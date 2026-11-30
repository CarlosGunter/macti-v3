# Guía de Despliegue Automático (CD) en Kubernetes con Forgejo Actions y Traefik

Esta guía complementa [migracion-forgejo.md](./migracion-forgejo.md) y describe paso a paso cómo actualizar automáticamente los pods de **Backend** y **Frontend** en tu clúster de Kubernetes cada vez que Forgejo Actions publique una nueva imagen OCI.

## Arquitectura y Flujo

- **Rama `main` -> Namespace `macti-prod`**: entorno de **producción**, expuesto en red mediante **Traefik**.
- **Rama `dev` -> Namespace `macti-dev`**: entorno de **pruebas**, **sin Ingress** (no expuesto en red); se accede bajo demanda con `kubectl port-forward`.
- **Mecanismo de CD (Push desde Forgejo Actions)**: al terminar el job `build-and-push`, un job `deploy` actualiza el `Deployment` del namespace correspondiente usando un `ServiceAccount` de Kubernetes con permisos mínimos.

```mermaid
flowchart LR
    A["Push / Merge en Forgejo"] -->|rama dev| B["Forgejo Actions: Build & Push OCI"]
    A -->|rama main| B
    B -->|Push imagen :sha-xxxx y :dev/:main| C["Forgejo Container Registry"]
    B -->|Job deploy: kubectl set image| D["API Server de Kubernetes"]
    D -->|rama dev| E["Namespace: macti-dev (Sin Ingress -> port-forward)"]
    D -->|rama main| F["Namespace: macti-prod (Expuesto con Traefik)"]
    E -.->|imagePullSecret| C
    F -.->|imagePullSecret| C
```

> [!TIP]
> Aunque tus manifiestos actuales usan `:dev` con `imagePullPolicy: Always`, en el despliegue automático actualizaremos el `Deployment` usando el tag inmutable `sha-<corto>` (o el digest `@sha256:...`) generado por `docker/metadata-action`. Así Kubernetes siempre detecta el cambio sin depender de `rollout restart`, sabes exactamente qué commit corre en cada pod y puedes hacer `kubectl rollout undo` al instante.

---

## Herramientas y Requisitos Previos

### En tu servidor Kubernetes
- Clúster Kubernetes funcional (K3s, kubeadm, MicroK8s, etc.) con **Traefik** operando como Ingress Controller.
- `kubectl` instalado y configurado con acceso administrativo (solo para la configuración inicial de los pasos 1 a 3).
- Conectividad HTTPS saliente desde los nodos de Kubernetes hacia `https://git.tu-dominio.com` para descargar las imágenes OCI.

### Entre `forgejo-runner` y el servidor Kubernetes
- El contenedor `forgejo-runner` debe poder alcanzar el **API Server de Kubernetes** (por defecto puerto `6443/TCP`, ej. `https://<IP-O-DOMINIO-K8S>:6443`).
  - *Nota*: Si por políticas de red el puerto `6443` no es accesible desde el runner, consulta la sección [Alternativa vía SSH](#alternativa-si-el-puerto-6443-no-es-accesible-desde-el-runner).

---

## Paso 1: Crear Namespaces y Credenciales del Registry OCI

Ejecuta los siguientes comandos en tu servidor Kubernetes para aislar `prod` y `dev`:

```bash
kubectl create namespace macti-prod
kubectl create namespace macti-dev
```

### Crear el `imagePullSecret` en ambos namespaces

1. En Forgejo, crea un usuario bot de **solo lectura** (ej. `k8s-pull-bot`) con acceso a la organización `macti` y genera un token con scope únicamente **`read:package`**.
2. Crea el secret `forgejo-regcred` en `macti-dev` y `macti-prod`:

```bash
for NS in macti-dev macti-prod; do
  kubectl create secret docker-registry forgejo-regcred \
    --namespace "$NS" \
    --docker-server=git.tu-dominio.com \
    --docker-username=k8s-pull-bot \
    --docker-password='<TOKEN_READ_PACKAGE>'
done
```

---

## Paso 2: Crear un ServiceAccount de Mínimo Privilegio (RBAC) para CI/CD

> [!CAUTION]
> **Nunca** subas tu `kubeconfig` de administrador (`cluster-admin`) a los secrets de Forgejo Actions. Crea un `ServiceAccount` restringido únicamente a actualizar Deployments en `macti-dev` y `macti-prod`.

### 2.1 Aplicar el manifiesto RBAC

Guarda el siguiente contenido como `k8s-ci-rbac.yaml` en tu servidor y aplícalo con `kubectl apply -f k8s-ci-rbac.yaml`:

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: forgejo-deployer
  namespace: macti-dev
---
apiVersion: v1
kind: Secret
metadata:
  name: forgejo-deployer-token
  namespace: macti-dev
  annotations:
    kubernetes.io/service-account.name: forgejo-deployer
type: kubernetes.io/service-account-token
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: macti-deployer-role
  namespace: macti-dev
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "watch", "patch", "update"]
  - apiGroups: ["apps"]
    resources: ["replicasets"]
    verbs: ["get", "list", "watch"]
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: macti-deployer-binding
  namespace: macti-dev
subjects:
  - kind: ServiceAccount
    name: forgejo-deployer
    namespace: macti-dev
roleRef:
  kind: Role
  name: macti-deployer-role
  apiGroup: rbac.authorization.k8s.io
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: macti-deployer-role
  namespace: macti-prod
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "watch", "patch", "update"]
  - apiGroups: ["apps"]
    resources: ["replicasets"]
    verbs: ["get", "list", "watch"]
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: macti-deployer-binding
  namespace: macti-prod
subjects:
  - kind: ServiceAccount
    name: forgejo-deployer
    namespace: macti-dev
roleRef:
  kind: Role
  name: macti-deployer-role
  apiGroup: rbac.authorization.k8s.io
```

### 2.2 Generar el `kubeconfig` restringido y codificarlo en Base64

Ejecuta este script en tu servidor Kubernetes (sustituyendo `<IP_O_DOMINIO_K8S>` por la dirección accesible desde tu `forgejo-runner`, sin usar `127.0.0.1`):

```bash
K8S_SERVER="https://<IP_O_DOMINIO_K8S>:6443"
CA_DATA=$(kubectl -n macti-dev get secret forgejo-deployer-token -o jsonpath='{.data.ca\.crt}')
TOKEN=$(kubectl -n macti-dev get secret forgejo-deployer-token -o jsonpath='{.data.token}' | base64 -d)

cat <<EOF > forgejo-kubeconfig.yaml
apiVersion: v1
kind: Config
clusters:
  - name: macti-cluster
    cluster:
      certificate-authority-data: ${CA_DATA}
      server: ${K8S_SERVER}
contexts:
  - name: forgejo-deployer@macti-cluster
    context:
      cluster: macti-cluster
      user: forgejo-deployer
      namespace: macti-dev
current-context: forgejo-deployer@macti-cluster
users:
  - name: forgejo-deployer
    user:
      token: ${TOKEN}
EOF

# Verifica que el kubeconfig restringido funciona y SOLO tiene acceso a macti-dev / macti-prod
kubectl --kubeconfig=forgejo-kubeconfig.yaml auth can-i patch deployments -n macti-dev   # debe responder: yes
kubectl --kubeconfig=forgejo-kubeconfig.yaml auth can-i patch deployments -n macti-prod  # debe responder: yes
kubectl --kubeconfig=forgejo-kubeconfig.yaml auth can-i get secrets -n kube-system       # debe responder: no

# Genera la cadena Base64 para copiar a Forgejo Secrets
base64 -w 0 forgejo-kubeconfig.yaml
echo ""
```

### 2.3 Guardar el Secret en Forgejo

1. Ve a tu repositorio en Forgejo -> **Configuración -> Actions -> Secrets -> Añadir secreto**.
2. Nombre: **`KUBECONFIG_B64`**
3. Valor: pega la cadena Base64 generada en el paso anterior.
4. Borra el archivo temporal del servidor: `rm -f forgejo-kubeconfig.yaml`.

---

## Paso 3: Manifiestos de Kubernetes (`macti-dev` y `macti-prod`)

A partir de tus manifiestos actuales, se realizan los siguientes ajustes clave:
1. Cambiar el registro de `ghcr.io/carlosgunter/...` a `git.tu-dominio.com/macti/...`.
2. Añadir `imagePullSecrets` con `forgejo-regcred`.
3. Separar por `namespace` (`macti-dev` y `macti-prod`).
4. Añadir `readinessProbe` y `resources` para que Kubernetes verifique que el contenedor realmente arrancó antes de dar por bueno el despliegue.

### 3.1 Entorno de Pruebas (`macti-dev`) — Sin exposición en red

Guarda y aplica `macti-dev.yaml` (`kubectl apply -f macti-dev.yaml`):

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: macti-backend
  namespace: macti-dev
spec:
  replicas: 1
  selector:
    matchLabels:
      app: macti-backend
  template:
    metadata:
      labels:
        app: macti-backend
    spec:
      imagePullSecrets:
        - name: forgejo-regcred
      containers:
        - name: backend-container
          image: git.tu-dominio.com/macti/macti-v3-backend:dev
          imagePullPolicy: Always
          ports:
            - containerPort: 8000
          env:
            # Tus variables de entorno para dev (o usa envFrom con ConfigMap/Secret)
          readinessProbe:
            tcpSocket:
              port: 8000
            initialDelaySeconds: 5
            periodSeconds: 10
          resources:
            requests:
              cpu: "100m"
              memory: "256Mi"
            limits:
              cpu: "500m"
              memory: "512Mi"
---
apiVersion: v1
kind: Service
metadata:
  name: macti-backend-svc
  namespace: macti-dev
spec:
  selector:
    app: macti-backend
  ports:
    - protocol: TCP
      port: 80
      targetPort: 8000
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: macti-frontend
  namespace: macti-dev
spec:
  replicas: 1
  selector:
    matchLabels:
      app: macti-frontend
  template:
    metadata:
      labels:
        app: macti-frontend
    spec:
      imagePullSecrets:
        - name: forgejo-regcred
      containers:
        - name: frontend-container
          image: git.tu-dominio.com/macti/macti-v3-frontend:dev
          imagePullPolicy: Always
          ports:
            - containerPort: 3000
          env:
            - name: K8S_API_URL
              value: "http://macti-backend-svc.macti-dev.svc.cluster.local"
          readinessProbe:
            tcpSocket:
              port: 3000
            initialDelaySeconds: 5
            periodSeconds: 10
          resources:
            requests:
              cpu: "100m"
              memory: "256Mi"
            limits:
              cpu: "500m"
              memory: "512Mi"
---
apiVersion: v1
kind: Service
metadata:
  name: macti-frontend-svc
  namespace: macti-dev
spec:
  selector:
    app: macti-frontend
  ports:
    - protocol: TCP
      port: 80
      targetPort: 3000
```

#### Cómo acceder al entorno `dev` cuando necesites probarlo
Al no crear ningún `Ingress` ni `IngressRoute` en `macti-dev`, el entorno queda **totalmente aislado de la red externa**. Cuando quieras probarlo desde tu equipo o servidor:

```bash
# En una terminal: exponer frontend localmente en http://127.0.0.1:3000/macti
kubectl -n macti-dev port-forward svc/macti-frontend-svc 3000:80

# En otra terminal (si necesitas probar la API directamente en http://127.0.0.1:8000/docs)
kubectl -n macti-dev port-forward svc/macti-backend-svc 8000:80
```

---

### 3.2 Entorno de Producción (`macti-prod`) — Expuesto con Traefik

Aplica los mismos `Deployment` y `Service` en el namespace **`macti-prod`** apuntando a los tags `:main` (y con tus variables de entorno de producción), **más** el enrutamiento de **Traefik**:

```yaml
# Ejemplo de IngressRoute nativo de Traefik (solo en macti-prod)
apiVersion: traefik.io/v1alpha1
kind: Middleware
metadata:
  name: macti-api-stripprefix
  namespace: macti-prod
spec:
  stripPrefix:
    prefixes:
      - /macti-api
---
apiVersion: traefik.io/v1alpha1
kind: IngressRoute
metadata:
  name: macti-prod-route
  namespace: macti-prod
spec:
  entryPoints:
    - websecure
  routes:
    - match: Host(`tlapoa.lamod.unam.mx`) && PathPrefix(`/macti-api`)
      kind: Rule
      middlewares:
        - name: macti-api-stripprefix
      services:
        - name: macti-backend-svc
          port: 80
    - match: Host(`tlapoa.lamod.unam.mx`) && PathPrefix(`/macti`)
      kind: Rule
      services:
        - name: macti-frontend-svc
          port: 80
  tls:
    certResolver: letsencrypt # Ajusta al certResolver o secretName que ya uses en Traefik
```

> [!NOTE]
> Si tu backend FastAPI ya configura `root_path="/macti-api"` o espera el prefijo `/macti-api` directamente, omite el middleware `macti-api-stripprefix`. Ajusta `entryPoints` y `tls` para que coincidan con tu configuración actual de Traefik.

---

## Paso 4: Agregar el Job `deploy` en Forgejo Actions

En tus workflows `.forgejo/workflows/backend-ci-cd.yml` y `.forgejo/workflows/frontend-ci-cd.yml` (creados en [migracion-forgejo.md](./migracion-forgejo.md)), agrega el job `deploy` dependiente de `build-and-push`.

### 4.1 Job `deploy` para `.forgejo/workflows/backend-ci-cd.yml`

Agrega lo siguiente al final de `jobs:` en `backend-ci-cd.yml`:

```yaml
  deploy:
    name: Desplegar API en Kubernetes
    needs: build-and-push
    if: github.event_name == 'push' && (github.ref == 'refs/heads/dev' || github.ref == 'refs/heads/main')
    runs-on: ubuntu-latest

    steps:
      - name: Instalar kubectl
        run: |
          if ! command -v kubectl >/dev/null 2>&1; then
            curl -fsSL "https://dl.k8s.io/release/$(curl -fsSL https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl" -o /usr/local/bin/kubectl
            chmod +x /usr/local/bin/kubectl
          fi

      - name: Configurar kubeconfig
        run: |
          mkdir -p "$HOME/.kube"
          echo "${{ secrets.KUBECONFIG_B64 }}" | base64 -d > "$HOME/.kube/config"
          chmod 600 "$HOME/.kube/config"

      - name: Actualizar Deployment en Kubernetes
        env:
          SHORT_SHA: ${{ github.sha }}
        run: |
          if [ "${{ github.ref }}" = "refs/heads/main" ]; then
            TARGET_NS="macti-prod"
          else
            TARGET_NS="macti-dev"
          fi

          TAG="sha-${SHORT_SHA:0:7}"
          IMAGE_REF="${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${TAG}"
          # Convierte a minúsculas por compatibilidad estricta con OCI
          IMAGE_REF=$(echo "$IMAGE_REF" | tr '[:upper:]' '[:lower:]')

          echo "Desplegando ${IMAGE_REF} en namespace ${TARGET_NS}..."
          kubectl -n "$TARGET_NS" set image deployment/macti-backend backend-container="$IMAGE_REF"

          if ! kubectl -n "$TARGET_NS" rollout status deployment/macti-backend --timeout=180s; then
            echo "::error::El rollout falló. Ejecutando rollback automático..."
            kubectl -n "$TARGET_NS" rollout undo deployment/macti-backend
            exit 1
          fi

      - name: Limpiar kubeconfig
        if: always()
        run: rm -f "$HOME/.kube/config"
```

### 4.2 Job `deploy` para `.forgejo/workflows/frontend-ci-cd.yml`

Es idéntico al anterior, cambiando únicamente el nombre del deployment (`macti-frontend`) y del contenedor (`frontend-container`):

```yaml
  deploy:
    name: Desplegar Frontend en Kubernetes
    needs: build-and-push
    if: github.event_name == 'push' && (github.ref == 'refs/heads/dev' || github.ref == 'refs/heads/main')
    runs-on: ubuntu-latest

    steps:
      - name: Instalar kubectl
        run: |
          if ! command -v kubectl >/dev/null 2>&1; then
            curl -fsSL "https://dl.k8s.io/release/$(curl -fsSL https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl" -o /usr/local/bin/kubectl
            chmod +x /usr/local/bin/kubectl
          fi

      - name: Configurar kubeconfig
        run: |
          mkdir -p "$HOME/.kube"
          echo "${{ secrets.KUBECONFIG_B64 }}" | base64 -d > "$HOME/.kube/config"
          chmod 600 "$HOME/.kube/config"

      - name: Actualizar Deployment en Kubernetes
        env:
          SHORT_SHA: ${{ github.sha }}
        run: |
          if [ "${{ github.ref }}" = "refs/heads/main" ]; then
            TARGET_NS="macti-prod"
          else
            TARGET_NS="macti-dev"
          fi

          TAG="sha-${SHORT_SHA:0:7}"
          IMAGE_REF="${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${TAG}"
          IMAGE_REF=$(echo "$IMAGE_REF" | tr '[:upper:]' '[:lower:]')

          echo "Desplegando ${IMAGE_REF} en namespace ${TARGET_NS}..."
          kubectl -n "$TARGET_NS" set image deployment/macti-frontend frontend-container="$IMAGE_REF"

          if ! kubectl -n "$TARGET_NS" rollout status deployment/macti-frontend --timeout=180s; then
            echo "::error::El rollout falló. Ejecutando rollback automático..."
            kubectl -n "$TARGET_NS" rollout undo deployment/macti-frontend
            exit 1
          fi

      - name: Limpiar kubeconfig
        if: always()
        run: rm -f "$HOME/.kube/config"
```

> [!IMPORTANT]
> Verifica que el nombre del contenedor en `kubectl set image` coincida exactamente con el `name:` definido en tus manifiestos (`backend-container` y `frontend-container`). Si en producción tienes otros nombres, ajústalos en el workflow.

---

## Alternativa si el puerto `6443` no es accesible desde el runner

Si el API Server de Kubernetes solo escucha en `127.0.0.1:6443` o está detrás de un firewall que bloquea al `forgejo-runner`, puedes mantener el mismo flujo ejecutando `kubectl` vía SSH con una llave dedicada (sin necesidad de `KUBECONFIG_B64`):

1. Crea un usuario restringido en el servidor (o usa una llave SSH dedicada `K8S_SSH_KEY` en Forgejo Secrets).
2. En el paso de despliegue del workflow:
   ```yaml
   - name: Desplegar vía SSH en el servidor K8s
     run: |
       ssh -i ~/.ssh/deploy_key -o StrictHostKeyChecking=accept-new deploy@<IP_SERVIDOR_K8S> \
         "kubectl -n $TARGET_NS set image deployment/macti-backend backend-container=$IMAGE_REF && kubectl -n $TARGET_NS rollout status deployment/macti-backend --timeout=180s"
   ```

---

## Paso 5: Verificación del Flujo Completo

1. **Prueba en `dev`**:
   - Haz un cambio menor en `backend/` o `frontend/`, abre un PR a `dev` y haz merge.
   - Observa en Forgejo -> **Actions** que se ejecuten `quality` -> `build-and-push` -> `deploy`.
   - En el servidor K8s, comprueba que el pod se actualizó a la imagen `:sha-<corto>`:
     ```bash
     kubectl -n macti-dev get pods -o custom-columns=NAME:.metadata.name,STATUS:.status.phase,IMAGE:.spec.containers[*].image
     ```
   - Verifica que `macti-dev` no tiene exposición pública (`kubectl -n macti-dev get ingress,ingressroute`) y accede con `kubectl -n macti-dev port-forward svc/macti-frontend-svc 3000:80`.
2. **Promoción a `main` (producción)**:
   - Abre un PR de `dev` -> `main` y haz merge.
   - Comprueba en Forgejo que el job `deploy` apunte automáticamente a `macti-prod`.
   - Valida el acceso HTTPS público a través de Traefik.

---

## Recomendaciones Críticas para `macti-monorepo`

### 1. Variables `NEXT_PUBLIC_*` en `frontend/Dockerfile` (¡Importante!)
Actualmente, `frontend/Dockerfile` tiene variables hardcodeadas como `ENV`, incluyendo el realm de desarrollo:
```dockerfile
ENV NEXT_PUBLIC_PRINCIPAL_KEYCLOAK_ISSUER=https://sso.lamod.unam.mx/auth/realms/macti3dev
```
Como Next.js incrusta las variables `NEXT_PUBLIC_*` en tiempo de compilación, si `main` (producción) y `dev` (pruebas) usan distintos realms de Keycloak o distintas URLs:
- Convierte esas líneas en `ARG` + `ENV` dentro de `frontend/Dockerfile`:
  ```dockerfile
  ARG NEXT_PUBLIC_APP_URL=https://tlapoa.lamod.unam.mx/macti
  ARG NEXT_PUBLIC_PRINCIPAL_KEYCLOAK_ISSUER=https://sso.lamod.unam.mx/auth/realms/macti3dev
  ENV NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL}
  ENV NEXT_PUBLIC_PRINCIPAL_KEYCLOAK_ISSUER=${NEXT_PUBLIC_PRINCIPAL_KEYCLOAK_ISSUER}
  ```
- Pásalas en `build-args` de `docker/build-push-action` seleccionando el valor según la rama (`main` vs `dev`).

### 2. Estrategia de despliegue si el Backend usa SQLite con volumen persistente
- Si `macti-backend` monta un `PersistentVolumeClaim` (`ReadWriteOnce`) con SQLite, un `RollingUpdate` por defecto intentará levantar el pod nuevo antes de apagar el viejo, lo que puede bloquear el volumen o corromper la base de datos.
- En ese caso, configura explícitamente `strategy: type: Recreate` en el `Deployment` de `macti-backend` (con PostgreSQL puedes mantener `RollingUpdate` sin problema).

### 3. Evitar que la política de limpieza borre la imagen en ejecución
- Asegúrate de que la política de retención de paquetes OCI en Forgejo conserve al menos las últimas **10–15 versiones** de `sha-*`. Si Kubernetes reinicia un pod antiguo cuya etiqueta `sha-*` ya fue borrada del registro, fallará con `ImagePullBackOff`.

### 4. Rollback manual de emergencia
Si una versión en producción presenta un bug lógico (aunque el pod haya pasado el `readinessProbe`), puedes revertir en segundos desde el servidor:
```bash
kubectl -n macti-prod rollout undo deployment/macti-backend
kubectl -n macti-prod rollout undo deployment/macti-frontend
```
