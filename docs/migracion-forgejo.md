# Guía de Migración de MACTI Monorepo a Forgejo (Local con HTTPS)

Esta guía describe paso a paso cómo migrar el repositorio **`macti-monorepo`** (actualmente en `https://github.com/CarlosGunter/macti-v3.git`) hacia una instancia local de **Forgejo** ya desplegada con dominio y HTTPS válido, incluyendo:

- Migración completa del repositorio (Git, Issues, Pull Requests, Releases y Labels).
- Configuración del **Registro de Contenedores OCI** integrado en Forgejo (reemplazando `ghcr.io`).
- Configuración de **Forgejo Actions** y **`forgejo-runner`** con soporte para Docker Buildx.
- Adaptación exacta de los workflows actuales (`branch-gatekeeper.yml`, `backend-ci-cd.yml` y `frontend-ci-cd.yml`).
- Recomendaciones de seguridad, almacenamiento, proxy inverso y mantenimiento.

> [!NOTE]
> A lo largo de esta guía se usa `git.tu-dominio.com` como ejemplo de tu dominio de Forgejo y `macti` como organización o usuario propietario. Sustituye ambos valores por los reales de tu instancia.

---

## Prerrequisitos

Antes de iniciar, verifica que cuentas con lo siguiente:

- [ ] Instancia de **Forgejo** en ejecución y accesible por HTTPS válido (`https://git.tu-dominio.com`).
- [ ] Acceso de administrador a Forgejo (para habilitar Actions/Packages y registrar runners).
- [ ] Cuenta de GitHub con permisos de administrador en `CarlosGunter/macti-v3` (para generar un token de migración).
- [ ] Un servidor o host con **Docker** y **Docker Compose** para ejecutar `forgejo-runner`.

---

## Fase 1: Verificar configuración en Forgejo (`app.ini`) y Reverse Proxy

### 1.1 Habilitar Actions y Container Registry en `app.ini`

En el archivo de configuración de Forgejo (usualmente `/data/gitea/conf/app.ini` o `/etc/forgejo/app.ini`), asegúrate de tener habilitados los módulos de **Actions** y **Packages (OCI)**:

```ini
[server]
DOMAIN = git.tu-dominio.com
ROOT_URL = https://git.tu-dominio.com/

[actions]
ENABLED = true
; Permite resolver acciones externas (actions/checkout, docker/*, astral-sh/setup-uv, pnpm/action-setup)
DEFAULT_ACTIONS_URL = github

[packages]
ENABLED = true
; Opcional: ajusta límites si las imágenes de Next.js + Python crecen (en bytes, -1 = sin límite)
LIMIT_TOTAL_OWNER_SIZE = -1
LIMIT_SIZE_CONTAINER = -1
```

Tras editar `app.ini`, reinicia tu instancia de Forgejo.

### 1.2 Verificar límites del Reverse Proxy (Crucial para imágenes OCI)

Las capas de imágenes Docker (especialmente el runtime de Next.js o dependencias de Python) pueden superar fácilmente los límites por defecto de un proxy inverso (ej. `1 MB` en Nginx), provocando errores `413 Request Entity Too Large` o `504 Gateway Timeout` durante `docker push`.

- **Nginx**:
  ```nginx
  client_max_body_size 0;
  proxy_read_timeout 600s;
  proxy_send_timeout 600s;
  proxy_request_buffering off;
  ```
- **Traefik / Caddy**: por defecto permiten cuerpos grandes, pero verifica que no existan middlewares de `buffering` o timeouts menores a 5 minutos para `/v2/*`.

---

## Fase 2: Migración Completa del Repositorio desde GitHub

### 2.1 Generar un Token de Acceso en GitHub

Para que Forgejo pueda importar **Issues, Pull Requests, Releases, Labels y Milestones** sin toparse con límites de la API de GitHub:

1. En GitHub, ve a **Settings -> Developer settings -> Personal access tokens -> Tokens (classic)**.
2. Genera un token temporal con los permisos `repo` (y `read:org` si aplica).
3. Copia el token (lo podrás revocar al terminar la migración).

### 2.2 Importar el repositorio en Forgejo

1. En Forgejo, crea la organización destino si aún no existe (recomendado: `macti`, en minúsculas para compatibilidad con OCI).
2. Haz clic en el botón **`+`** (arriba a la derecha) -> **Nueva migración** -> selecciona **GitHub**.
3. Completa el formulario:
   - **URL de clonación**: `https://github.com/CarlosGunter/macti-v3.git`
   - **Token de acceso**: pega el token de GitHub del paso 2.1.
   - **Propietario**: selecciona tu organización (`macti`) o usuario.
   - **Nombre del repositorio**: `macti-v3` (o `macti-monorepo`).
   - **Espejo (Mirror)**: **desmarcado** (ya que es una migración definitiva).
   - **Elementos a migrar**: marca **Issues**, **Pull Requests**, **Releases**, **Labels**, **Milestones** y **Wiki** (si la usas).
4. Haz clic en **Migrar repositorio** y espera a que finalice.

### 2.3 Configurar Reglas de Protección de Ramas en Forgejo

En el nuevo repositorio, ve a **Configuración (Settings) -> Ramas (Branches) -> Añadir regla de protección** y crea reglas para **`main`** y **`dev`**:

- **Para `main`**:
  - Habilitar protección de rama.
  - Deshabilitar push directo (**Disable Push**).
  - Requerir Pull Request antes de hacer merge.
  - Habilitar comprobación de estado (**Enable Status Check**) y requerir el job de `Branch Gatekeeper`.
- **Para `dev`**:
  - Habilitar protección de rama.
  - Deshabilitar push directo (**Disable Push**).
  - Requerir Pull Request antes de hacer merge.
  - Habilitar comprobación de estado para los jobs de validación (`Branch Gatekeeper`, `Control de Calidad de API`, `Control de Calidad de Frontend`).

> [!TIP]
> Proteger `main` y `dev` directamente en Forgejo elimina la necesidad de consultar la API tras un push para bloquear pushes directos, haciendo el flujo más seguro y simple que en GitHub.

### 2.4 Actualizar el remoto Git en las máquinas de desarrollo

En tu copia local actual:

```bash
# Verificar el remoto actual
git remote -v

# Cambiar origin hacia tu instancia de Forgejo (HTTPS o SSH)
git remote set-url origin https://git.tu-dominio.com/macti/macti-v3.git
# (Alternativa SSH)
# git remote set-url origin git@git.tu-dominio.com:macti/macti-v3.git

# Sincronizar referencias
git fetch --all --prune
```

### 2.5 Actualizar referencias internas en la documentación

Recuerda actualizar las referencias explícitas a GitHub detectadas en el repositorio:

- `README.md` (línea 66): cambiar `git clone https://github.com/CarlosGunter/macti-v3.git` por la nueva URL de Forgejo.
- `CONTRIBUTING.md` (línea 3): actualizar mención de GitHub a Forgejo.

---

## Fase 3: Almacenamiento de Imágenes OCI (Forgejo Container Registry)

Forgejo incluye un **registro OCI nativo** compatible con Docker, Podman, Buildx y Kubernetes bajo el mismo dominio HTTPS de tu instancia.

### 3.1 Convención de nombres de imágenes

El formato de Forgejo Container Registry es estrictamente en **minúsculas**:

```text
<dominio-forgejo>/<propietario>/<nombre-imagen>:<tag>
```

Para `macti-monorepo`, las imágenes quedarán así:

- **Backend**: `git.tu-dominio.com/macti/macti-v3-backend:<tag>`
- **Frontend**: `git.tu-dominio.com/macti/macti-v3-frontend:<tag>`

> [!IMPORTANT]
> En Forgejo, el token automático de Actions (`GITHUB_TOKEN` / `FORGEJO_TOKEN`) **no tiene permisos de escritura sobre el registro de paquetes OCI** en la mayoría de versiones. Debes usar un **Token de Acceso Personal (PAT)** de un usuario o cuenta bot con scope `write:package`.

### 3.2 Crear cuenta Bot de CI y Token de Registro (Recomendado)

1. Crea un usuario dedicado en Forgejo llamado, por ejemplo, `ci-bot` y agrégalo a tu organización `macti` con permisos de **Escritura** en el repositorio y **Paquetes**.
2. Inicia sesión como `ci-bot` -> **Configuración -> Aplicaciones -> Generar nuevo token**:
   - **Nombre**: `macti-oci-registry`
   - **Permisos (Scopes)**: `write:package` y `read:package` (y `read:repository` si usas el mismo token para consultar la API de PRs).
3. Copia el token generado.

### 3.3 Configurar Variables y Secrets en Forgejo

En el repositorio (o a nivel de organización `macti` para reutilizarlos), ve a **Configuración -> Actions**:

1. En **Variables** (no sensibles):
   - `REGISTRY`: `git.tu-dominio.com`
2. En **Secrets** (cifrados):
   - `REGISTRY_USER`: `ci-bot`
   - `REGISTRY_TOKEN`: `<el-token-generado-en-3.2>`

### 3.4 Probar el registro OCI manualmente

Verifica desde tu equipo local que el login y push funcionan correctamente a través de HTTPS:

```bash
echo "<TU_REGISTRY_TOKEN>" | docker login git.tu-dominio.com -u ci-bot --password-stdin

# Ejemplo de prueba rápida con el backend
docker build -t git.tu-dominio.com/macti/macti-v3-backend:test ./backend
docker push git.tu-dominio.com/macti/macti-v3-backend:test
```

Después del push, verifica en la web de Forgejo dentro de la pestaña **Paquetes (Packages)** de tu organización/usuario que aparezca la imagen y enlázala al repositorio `macti-v3` si deseas que se muestre directamente en el panel del repo.

### 3.5 (Opcional) Migrar imágenes existentes desde `ghcr.io`

Si necesitas conservar tags ya publicados en GitHub Container Registry sin reconstruirlos, puedes copiarlos preservando manifiestos con `skopeo` (o con `docker pull` / `tag` / `push`):

```bash
# Opción rápida con Docker
docker pull ghcr.io/carlosgunter/macti-v3-backend:dev
docker tag ghcr.io/carlosgunter/macti-v3-backend:dev git.tu-dominio.com/macti/macti-v3-backend:dev
docker push git.tu-dominio.com/macti/macti-v3-backend:dev
```

### 3.6 Consumo desde Kubernetes / Producción

Si tus paquetes en Forgejo son privados y despliegas en Kubernetes (como sugiere `K8S_API_URL` en `frontend/Dockerfile`), crea un `imagePullSecret` usando un token de **solo lectura** (`read:package`):

```bash
kubectl create secret docker-registry forgejo-regcred \
  --docker-server=git.tu-dominio.com \
  --docker-username=k8s-pull-bot \
  --docker-password=<TOKEN_SOLO_LECTURA> \
  -n <tu-namespace>
```

---

## Fase 4: Desplegar y Registrar `forgejo-runner` para CI/CD

Los pipelines de `backend` y `frontend` ejecutan `docker/setup-buildx-action` y `docker/build-push-action`. Para que esto funcione de forma segura y aislada, la arquitectura recomendada es desplegar **`forgejo-runner` junto a un contenedor `docker:dind` (Docker-in-Docker)**.

### 4.1 Obtener el token de registro del runner

En Forgejo:
- Para un runner compartido por toda la instancia: **Administración del sitio -> Actions -> Runners -> Crear nuevo runner**.
- Para un runner exclusivo de tu organización: **Organización `macti` -> Configuración -> Actions -> Runners -> Crear nuevo runner**.

Copia el **token de registro**.

### 4.2 Levantar `forgejo-runner` + `docker:dind` con Docker Compose

Crea un directorio (ej. `/opt/forgejo-runner`) con el siguiente `docker-compose.yml`:

```yaml
services:
  docker-in-docker:
    image: docker:27-dind
    container_name: forgejo-dind
    privileged: true
    restart: unless-stopped
    environment:
      DOCKER_TLS_CERTDIR: /certs
    volumes:
      - dind-certs:/certs
      - dind-storage:/var/lib/docker

  runner:
    image: code.forgejo.org/forgejo/runner:6
    container_name: forgejo-runner
    restart: unless-stopped
    depends_on:
      - docker-in-docker
    environment:
      DOCKER_HOST: tcp://docker-in-docker:2376
      DOCKER_TLS_VERIFY: "1"
      DOCKER_CERT_PATH: /certs/client
    volumes:
      - ./data:/data
      - ./config.yml:/config.yml:ro
      - dind-certs:/certs/client:ro
    command: daemon --config /config.yml

volumes:
  dind-certs:
  dind-storage:
```

### 4.3 Generar `config.yml` y registrar el runner

1. Genera la configuración base y ajústala:
   ```bash
   docker run --rm code.forgejo.org/forgejo/runner:6 generate-config > config.yml
   ```
2. En `config.yml`, asegúrate de configurar la etiqueta `ubuntu-latest` con una imagen compatible con Actions (que incluya `git`, `curl`, `node`, `docker`, etc.) y habilitar acceso al demonio `dind`:
   ```yaml
   runner:
     capacity: 2
     labels:
       - "ubuntu-latest:docker://data.forgejo.org/docker/node:22-bookworm"
       # Alternativa más completa (más pesada, muy cercana a GitHub ubuntu-latest):
       # - "ubuntu-latest:docker://catthehacker/ubuntu:act-latest"

   container:
     network: "forgejo-runner_default"
     privileged: true
     valid_volumes:
       - '**'
   ```
3. Registra el runner una sola vez:
   ```bash
   mkdir -p ./data
   docker compose run --rm runner register --no-interactive \
     --instance https://git.tu-dominio.com \
     --token <TOKEN_DE_REGISTRO_DEL_RUNNER> \
     --name macti-runner-01 \
     --labels ubuntu-latest:docker://catthehacker/ubuntu:act-latest
   ```
4. Inicia el stack:
   ```bash
   docker compose up -d
   ```
5. Verifica en la interfaz web de Forgejo (**Actions -> Runners**) que `macti-runner-01` aparezca en estado **Idle (En línea)**.

---

## Fase 5: Adaptación de los Workflows de CI/CD de MACTI

### 5.1 Resumen de cambios necesarios en los workflows actuales

Al auditar los 3 workflows actuales en `.github/workflows/`, se detectaron los siguientes puntos que **deben adaptarse** para Forgejo:

| Elemento en `.github/workflows/` | Problema en Forgejo | Solución aplicada |
| :--- | :--- | :--- |
| Carpeta `.github/workflows/` | Aunque Forgejo puede leerla como fallback, el estándar nativo es `.forgejo/workflows/`. | Mover los archivos a `.forgejo/workflows/` y actualizar los filtros `grep -qE` dentro de los scripts. |
| `REGISTRY: ghcr.io` | Apunta al registro de GitHub. | Usar `${{ vars.REGISTRY }}` (`git.tu-dominio.com`). |
| `secrets.GITHUB_TOKEN` en `docker/login-action` | El token efímero de Actions en Forgejo no suele permitir push de paquetes OCI. | Usar `${{ secrets.REGISTRY_USER }}` y `${{ secrets.REGISTRY_TOKEN }}`. |
| `cache-from: type=gha` y `cache-to: type=gha` | La caché `type=gha` es exclusiva de la API de GitHub Actions y falla en Forgejo. | Cambiar a caché en el propio registro OCI: `type=registry,ref=${{ vars.REGISTRY }}/${{ env.IMAGE_NAME }}:buildcache`. |
| `gh api` en `branch-gatekeeper.yml` | La CLI `gh` solo consulta la API de GitHub. | Reemplazar por protección de ramas nativa en Forgejo + validación en `pull_request` (o consulta con `curl` a `/api/v1/repos/...`). |
| `on: workflow_run` | El soporte en Forgejo depende de la versión (introducido en versiones recientes) y añade complejidad innecesaria si `dev` ya está protegida. | Disparar `backend-ci-cd.yml` y `frontend-ci-cd.yml` directamente con `push` y `pull_request` sobre `dev` (más simple y confiable). |

### 5.2 Workflow 1: `.forgejo/workflows/branch-gatekeeper.yml`

Valida las reglas de ramas (`feature/*` / `fix/*` -> `dev`, y únicamente `dev` -> `main`) en cada Pull Request. Al estar combinada con la protección de ramas de la Fase 2.3, nadie podrá hacer push directo a `dev` ni `main`.

```yaml
name: Branch Gatekeeper

on:
  pull_request:
    branches:
      - dev
      - main

jobs:
  validate:
    name: Validar Reglas de Ramas
    runs-on: ubuntu-latest
    steps:
      - name: Validar origen del Pull Request
        env:
          PR_SOURCE_BRANCH: ${{ github.head_ref }}
          PR_TARGET_BRANCH: ${{ github.base_ref }}
        run: |
          echo "Verificando reglas de ramas del Pull Request..."
          echo "Rama origen: $PR_SOURCE_BRANCH"
          echo "Rama destino: $PR_TARGET_BRANCH"

          case "$PR_TARGET_BRANCH" in
            dev)
              if [ -z "$PR_SOURCE_BRANCH" ] || [ "$PR_SOURCE_BRANCH" = "dev" ] || [ "$PR_SOURCE_BRANCH" = "main" ]; then
                echo "::error::Los Pull Requests hacia 'dev' deben originarse en una rama secundaria (feature/*, fix/*, etc.)."
                exit 1
              fi
              ;;
            main)
              if [ "$PR_SOURCE_BRANCH" != "dev" ]; then
                echo "::error::Los Pull Requests hacia 'main' solo pueden originarse en la rama 'dev'."
                exit 1
              fi
              ;;
            *)
              echo "::error::Rama destino no contemplada: '$PR_TARGET_BRANCH'."
              exit 1
              ;;
          esac

          echo "Validación de PR exitosa."
```

### 5.3 Workflow 2: `.forgejo/workflows/backend-ci-cd.yml`

```yaml
name: API CI/CD

on:
  push:
    branches: [ dev, main ]
  pull_request:
    branches: [ dev ]
  workflow_dispatch:

env:
  REGISTRY: ${{ vars.REGISTRY }}
  IMAGE_NAME: ${{ github.repository }}-backend
  PYTHON_VERSION: "3.15"

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  initialize:
    name: Inicializar Pipeline de API
    runs-on: ubuntu-latest
    outputs:
      should_run: ${{ steps.check.outputs.should_run }}
    steps:
      - name: Checkout del código
        uses: actions/checkout@v4
        with:
          fetch-depth: 2

      - name: Determinar si debe ejecutarse
        id: check
        run: |
          SHOULD_RUN="false"
          if [ "${{ github.event_name }}" = "pull_request" ]; then
            git fetch origin ${{ github.base_ref }} --depth=1
            FILES_CHANGED=$(git diff --name-only origin/${{ github.base_ref }}...HEAD || true)
            if echo "$FILES_CHANGED" | grep -qE '^(backend/|\.forgejo/workflows/backend-ci-cd.yml)'; then
              SHOULD_RUN="true"
            fi
          elif [ "${{ github.event_name }}" = "push" ]; then
            FILES_CHANGED=$(git diff --name-only HEAD~1 HEAD || true)
            if echo "$FILES_CHANGED" | grep -qE '^(backend/|\.forgejo/workflows/backend-ci-cd.yml)'; then
              SHOULD_RUN="true"
            fi
          else
            SHOULD_RUN="true"
          fi
          echo "should_run=$SHOULD_RUN" >> "$GITHUB_OUTPUT"

  quality:
    name: Control de Calidad de API
    needs: initialize
    if: needs.initialize.outputs.should_run == 'true'
    runs-on: ubuntu-latest

    steps:
      - name: Checkout del código
        uses: actions/checkout@v4

      - name: Configurar uv
        uses: astral-sh/setup-uv@v7

      - name: Configurar Python
        uses: actions/setup-python@v5
        with:
          python-version: ${{ env.PYTHON_VERSION }}

      - name: Instalar dependencias de desarrollo
        run: uv sync --locked --group dev
        working-directory: backend

      - name: Validar Ruff (Linter)
        run: uv run ruff check .
        working-directory: backend

      - name: Validar formato con Ruff
        run: uv run ruff format --check .
        working-directory: backend

      - name: Validar tipos con Pyright
        run: uvx pyright --venvpath .
        working-directory: backend

  build-and-push:
    name: Construcción y Publicación de API
    needs: quality
    runs-on: ubuntu-latest

    steps:
      - name: Checkout del código
        uses: actions/checkout@v4

      - name: Configurar Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Iniciar sesión en Forgejo Container Registry
        if: github.event_name == 'push' || github.event_name == 'workflow_dispatch'
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ secrets.REGISTRY_USER }}
          password: ${{ secrets.REGISTRY_TOKEN }}

      - name: Extraer metadatos de Docker
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
          tags: |
            type=ref,event=branch
            type=ref,event=pr
            type=sha,format=short

      - name: Construir y publicar imagen Docker
        uses: docker/build-push-action@v5
        with:
          context: ./backend
          file: ./backend/Dockerfile
          push: ${{ github.event_name == 'push' || github.event_name == 'workflow_dispatch' }}
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=registry,ref=${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:buildcache
          cache-to: type=registry,ref=${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:buildcache,mode=max,ignore-error=true
```

### 5.4 Workflow 3: `.forgejo/workflows/frontend-ci-cd.yml`

```yaml
name: Frontend CI/CD Pipeline

on:
  push:
    branches: [ dev, main ]
  pull_request:
    branches: [ dev ]
  workflow_dispatch:

env:
  REGISTRY: ${{ vars.REGISTRY }}
  IMAGE_NAME: ${{ github.repository }}-frontend
  NODE_VERSION: "24.22.x"

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  initialize:
    name: Inicializar Pipeline de Frontend
    runs-on: ubuntu-latest
    outputs:
      should_run: ${{ steps.check.outputs.should_run }}
    steps:
      - name: Checkout del código
        uses: actions/checkout@v4
        with:
          fetch-depth: 2

      - name: Determinar si debe ejecutarse
        id: check
        run: |
          SHOULD_RUN="false"
          if [ "${{ github.event_name }}" = "pull_request" ]; then
            git fetch origin ${{ github.base_ref }} --depth=1
            FILES_CHANGED=$(git diff --name-only origin/${{ github.base_ref }}...HEAD || true)
            if echo "$FILES_CHANGED" | grep -qE '^(frontend/|\.forgejo/workflows/frontend-ci-cd.yml)'; then
              SHOULD_RUN="true"
            fi
          elif [ "${{ github.event_name }}" = "push" ]; then
            FILES_CHANGED=$(git diff --name-only HEAD~1 HEAD || true)
            if echo "$FILES_CHANGED" | grep -qE '^(frontend/|\.forgejo/workflows/frontend-ci-cd.yml)'; then
              SHOULD_RUN="true"
            fi
          else
            SHOULD_RUN="true"
          fi
          echo "should_run=$SHOULD_RUN" >> "$GITHUB_OUTPUT"

  quality:
    name: Control de Calidad de Frontend
    needs: initialize
    if: needs.initialize.outputs.should_run == 'true'
    runs-on: ubuntu-latest

    steps:
      - name: Checkout del código
        uses: actions/checkout@v4

      - name: Instalar pnpm
        uses: pnpm/action-setup@v4
        with:
          version: 10

      - name: Configurar Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'pnpm'
          cache-dependency-path: frontend/pnpm-lock.yaml

      - name: Instalar dependencias
        run: pnpm install --frozen-lockfile
        working-directory: frontend

      - name: Validar Biome (Linter y Formateador)
        run: pnpm exec biome ci ./src
        working-directory: frontend

  build-and-push:
    name: Construcción y Publicación de Frontend
    needs: quality
    runs-on: ubuntu-latest

    steps:
      - name: Checkout del código
        uses: actions/checkout@v4

      - name: Configurar Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Iniciar sesión en Forgejo Container Registry
        if: github.event_name == 'push' || github.event_name == 'workflow_dispatch'
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ secrets.REGISTRY_USER }}
          password: ${{ secrets.REGISTRY_TOKEN }}

      - name: Extraer metadatos de Docker
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
          tags: |
            type=ref,event=branch
            type=ref,event=pr
            type=sha,format=short

      - name: Construir y Subir Imagen Docker
        uses: docker/build-push-action@v5
        with:
          context: ./frontend
          file: ./frontend/Dockerfile
          push: ${{ github.event_name == 'push' || github.event_name == 'workflow_dispatch' }}
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=registry,ref=${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:buildcache
          cache-to: type=registry,ref=${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:buildcache,mode=max,ignore-error=true
```

> [!WARNING]
> Una vez que los nuevos workflows en `.forgejo/workflows/` funcionen correctamente, elimina la carpeta `.github/workflows/` para evitar ejecuciones duplicadas.

---

## Fase 6: Checklist de Validación End-to-End

Antes de dar por concluida la migración, ejecuta estas pruebas en orden:

1. **Git y protección de ramas**:
   - Intenta hacer push directo a `dev` -> Forgejo debe rechazarlo.
   - Crea una rama `ci/migracion-forgejo` desde `dev` con los archivos de `.forgejo/workflows/` y abre un PR hacia `dev`.
2. **Validación en PR**:
   - Verifica que `Branch Gatekeeper` pase en verde.
   - Verifica que `quality` y `build-and-push` (sin push) se ejecuten en `forgejo-runner` sin errores.
3. **Publicación OCI al hacer merge a `dev`**:
   - Haz merge del PR a `dev`.
   - Comprueba en la pestaña **Actions** que los pipelines construyan y suban las imágenes a `git.tu-dominio.com/macti/macti-v3-backend:dev` y `macti-v3-frontend:dev` junto con sus tags `sha-*` y `buildcache`.
4. **Descarga desde otro entorno**:
   - Desde tu servidor de despliegue o clúster, ejecuta `docker pull git.tu-dominio.com/macti/macti-v3-backend:dev` y verifica que la imagen arranca correctamente.
5. **Limpieza en GitHub**:
   - Revoca el token temporal de GitHub generado en la Fase 2.1.

---

## Recomendaciones de Operación, Seguridad y Mantenimiento

### 1. Limpieza automática de imágenes OCI y espacio en disco
- Cada merge genera tags `sha-<corto>` que se acumulan indefinidamente. En Forgejo (**Organización -> Configuración -> Paquetes -> Reglas de limpieza**), configura una política de retención para conservar, por ejemplo, las últimas **10–15 versiones** por paquete y **proteger** mediante regex los tags estables (`^(main|dev|latest|buildcache|v\d+\.\d+\.\d+)$`).
- Ejecuta periódicamente `docker system prune -af --filter "until=168h"` sobre el contenedor `dind` (o programa un cron semanal) para que el volumen `dind-storage` no llene el disco del host del runner.

### 2. Imágenes base externas y límites de descarga (Rate Limits)
- `backend/Dockerfile` descarga `ghcr.io/astral-sh/uv:0.13-trixie-slim` y `debian:trixie-slim`; `frontend/Dockerfile` descarga `node:24.22.3-slim`.
- Aunque el repositorio sea local, el runner necesita salida a internet para descargar esas imágenes base y las dependencias de `uv` / `pnpm`.
- Si el equipo hace muchos builds diarios y sufre límites de Docker Hub (`429 Too Many Requests`), considera configurar un **registry pull-through cache** local o espejar las imágenes base en el propio registro de Forgejo.

### 3. Seguridad del `forgejo-runner`
- Evita montar `/var/run/docker.sock` del host en el runner; usar `docker:dind` (Fase 4) aísla los builds del demonio Docker del servidor.
- Usa cuentas bot separadas con el **principio de mínimo privilegio**: `ci-bot` (`write:package`) solo para CI/CD y `k8s-pull-bot` (`read:package`) solo para despliegue.
- Mantén actualizados tanto Forgejo como `forgejo-runner` para recibir correcciones de seguridad y mayor compatibilidad con eventos de Actions.

### 4. Respaldos (Backups) integrales
- Asegúrate de respaldar **tres componentes** (no solo los repositorios Git):
  1. Base de datos de Forgejo (PostgreSQL/SQLite).
  2. Repositorios Git y configuración (`app.ini`, claves SSH).
  3. Directorio de almacenamiento de **Packages/OCI** (o bucket S3/MinIO si lo configuras en `[packages] STORAGE_TYPE = minio`).
- Si las imágenes OCI crecen mucho, evalúa mover el almacenamiento de `[packages]` a un almacenamiento de objetos compatible con S3 (ej. MinIO o Garage) para separar el backup de código del peso de los contenedores.

### 5. Cierre limpio en GitHub (Evitar "Split-Brain")
- Una vez validado el flujo en Forgejo, **archiva el repositorio en GitHub** (`Settings -> Danger Zone -> Archive this repository`) y deja un aviso al inicio del `README.md` apuntando a `https://git.tu-dominio.com/macti/macti-v3`. Así evitarás que algún colaborador siga subiendo commits al repositorio antiguo por error.

---

## Siguiente Paso: Despliegue Automático (CD) en Kubernetes

Una vez que tus pipelines publiquen imágenes OCI en Forgejo, continúa con [despliegue-automatico-k8s.md](./despliegue-automatico-k8s.md) para automatizar la actualización de los pods de `macti-dev` y `macti-prod` (con Traefik) desde Forgejo Actions.

