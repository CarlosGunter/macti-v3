import type { Metadata } from "next";
import Link from "next/link";
import { HeaderBasic } from "@/shared/components/common/HeaderBasic";
import { JsonLd } from "@/shared/components/seo/JsonLd";
import { buildCanonicalUrl } from "@/shared/config/seo";

const PAGE_TITLE = "Política de Cookies";
const PAGE_DESCRIPTION =
  "Información sobre el uso de cookies técnicas y almacenamiento local en la plataforma educativa MACTI de la UNAM.";
const CANONICAL_URL = buildCanonicalUrl("/politica-de-cookies");

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: CANONICAL_URL,
  },
  openGraph: {
    title: `${PAGE_TITLE} | MACTI`,
    description: PAGE_DESCRIPTION,
    url: CANONICAL_URL,
  },
  twitter: {
    title: `${PAGE_TITLE} | MACTI`,
    description: PAGE_DESCRIPTION,
  },
};

const COOKIE_ITEMS = [
  {
    name: "auth-<instituto>.session_token",
    provider: "MACTI (Better Auth)",
    purpose:
      "Mantiene la sesión autenticada del usuario dentro del instituto o dependencia seleccionada.",
    duration: "24 horas de inactividad (se renueva cada 15 minutos con uso activo)",
    type: "Estrictamente necesaria",
  },
  {
    name: "auth-<instituto>.* (estado OAuth / seguridad)",
    provider: "MACTI (Better Auth)",
    purpose:
      "Protege el flujo de inicio de sesión OAuth 2.0 / OIDC contra ataques CSRF y valida la redirección segura.",
    duration: "Temporal (duración del proceso de inicio de sesión)",
    type: "Estrictamente necesaria",
  },
  {
    name: "Cookies de sesión SSO",
    provider: "Keycloak (servicio institucional de identidad)",
    purpose:
      "Gestiona la autenticación única (Single Sign-On) durante el inicio y cierre de sesión con la cuenta institucional.",
    duration: "Según la configuración de sesión del servidor de identidad Keycloak",
    type: "Estrictamente necesaria (servicio de identidad)",
  },
  {
    name: "runtime-recovery-reloads:<ruta>",
    provider: "MACTI (sessionStorage del navegador)",
    purpose:
      "Almacenamiento técnico temporal que evita recargas infinitas si ocurre un error de carga de recursos tras una actualización de la plataforma.",
    duration: "Solo durante la sesión de la pestaña actual",
    type: "Almacenamiento técnico",
  },
] as const;

const BROWSER_GUIDES = [
  {
    name: "Google Chrome",
    steps:
      "Configuración → Privacidad y seguridad → Cookies de terceros / Datos de sitios.",
  },
  {
    name: "Mozilla Firefox",
    steps: "Ajustes → Privacidad y seguridad → Cookies y datos del sitio.",
  },
  {
    name: "Microsoft Edge",
    steps:
      "Configuración → Cookies y permisos del sitio → Administrar y eliminar cookies.",
  },
  {
    name: "Safari",
    steps: "Ajustes (o Preferencias) → Privacidad → Gestionar datos de sitios web.",
  },
] as const;

const PRIVACY_NOTICE_URL =
  "https://www.geofisica.unam.mx/recursos/docs/IGEF_aviso_privacidad_20190802.pdf";

export default function PoliticaDeCookiesPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Inicio",
        item: buildCanonicalUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: PAGE_TITLE,
        item: CANONICAL_URL,
      },
    ],
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <HeaderBasic />
      <main className="w-11/12 max-w-5xl mx-auto py-6 sm:py-8 space-y-8">
        <section className="w-full bg-[#0b2027] text-white py-10 px-6 sm:px-10 rounded-2xl text-center flex flex-col items-center justify-center space-y-4 border-b-4 border-border">
          <p className="text-sm uppercase tracking-widest text-accent font-semibold">
            Proyecto MACTI · UNAM
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
            Política de Cookies
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            En MACTI valoramos tu privacidad. Esta página explica qué cookies y mecanismos
            de almacenamiento técnico utiliza nuestra plataforma, con qué finalidad y cómo
            puedes gestionarlos desde tu navegador.
          </p>
        </section>

        <article className="bg-background-form text-background-form-foreground rounded-2xl border border-foreground/15 p-6 sm:p-10 space-y-8 shadow-sm">
          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-secondary">
              1. ¿Qué son las cookies?
            </h2>
            <p className="text-base sm:text-lg leading-relaxed">
              Las cookies son pequeños archivos de texto que los sitios web guardan en tu
              navegador para recordar información técnica sobre tu visita, como mantener
              tu sesión iniciada mientras navegas entre páginas. De forma complementaria,
              los navegadores ofrecen mecanismos de almacenamiento local temporal (como{" "}
              <code className="px-1.5 py-0.5 rounded bg-foreground/10 text-sm font-mono">
                sessionStorage
              </code>
              ) que permiten mejorar la estabilidad de la aplicación.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-secondary">
              2. ¿Qué tipo de cookies utiliza MACTI?
            </h2>
            <p className="text-base sm:text-lg leading-relaxed">
              MACTI utiliza{" "}
              <strong>exclusivamente cookies técnicas y estrictamente necesarias</strong>{" "}
              para permitir el inicio de sesión seguro, mantener tu sesión activa por
              instituto o dependencia y asegurar el correcto funcionamiento de la
              aplicación.
            </p>
            <div className="rounded-xl border-l-4 border-secondary bg-background/70 p-4 text-base leading-relaxed">
              <strong>Sin rastreo ni publicidad:</strong> Esta plataforma{" "}
              <strong>no utiliza</strong> cookies de analítica web, perfiles comerciales,
              publicidad ni seguimiento de terceros con fines de mercadotecnia.
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-secondary">
              3. Detalle de cookies y almacenamiento técnico
            </h2>
            <p className="text-base sm:text-lg leading-relaxed">
              A continuación se enumeran las cookies y claves de almacenamiento utilizadas
              por MACTI:
            </p>
            <div className="overflow-x-auto rounded-xl border border-foreground/15">
              <table className="w-full text-left border-collapse text-sm sm:text-base">
                <thead className="bg-secondary text-secondary-foreground">
                  <tr>
                    <th className="py-3 px-4 font-bold">Nombre / Clave</th>
                    <th className="py-3 px-4 font-bold">Origen</th>
                    <th className="py-3 px-4 font-bold">Finalidad</th>
                    <th className="py-3 px-4 font-bold">Duración</th>
                    <th className="py-3 px-4 font-bold">Categoría</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-foreground/10 bg-white/70">
                  {COOKIE_ITEMS.map((item) => (
                    <tr key={item.name} className="align-top">
                      <td className="py-3 px-4 font-mono text-xs sm:text-sm font-semibold whitespace-nowrap">
                        {item.name}
                      </td>
                      <td className="py-3 px-4">{item.provider}</td>
                      <td className="py-3 px-4">{item.purpose}</td>
                      <td className="py-3 px-4">{item.duration}</td>
                      <td className="py-3 px-4 whitespace-nowrap">{item.type}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-secondary">
              4. Plataformas institucionales enlazadas
            </h2>
            <p className="text-base sm:text-lg leading-relaxed">
              Desde los espacios de cada dependencia en MACTI se proporcionan enlaces a
              servicios educativos externos como <strong>Moodle</strong> y{" "}
              <strong>JupyterHub</strong>. Al acceder a dichas plataformas, cada servicio
              opera bajo su propio dominio y puede establecer sus propias cookies técnicas
              o de sesión conforme a sus políticas respectivas.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-secondary">
              5. Cómo gestionar o deshabilitar cookies en tu navegador
            </h2>
            <p className="text-base sm:text-lg leading-relaxed">
              Puedes consultar, bloquear o eliminar las cookies en cualquier momento desde
              la configuración de tu navegador. Ten en cuenta que, al tratarse únicamente
              de cookies estrictamente necesarias para la autenticación, deshabilitarlas
              impedirá iniciar sesión o acceder a funciones que requieren cuenta en MACTI.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {BROWSER_GUIDES.map((browser) => (
                <li
                  key={browser.name}
                  className="rounded-xl border border-foreground/15 bg-white/60 p-4 space-y-1"
                >
                  <p className="font-bold text-secondary">{browser.name}</p>
                  <p className="text-sm sm:text-base leading-snug">{browser.steps}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-secondary">
              6. Protección de datos y actualizaciones
            </h2>
            <p className="text-base sm:text-lg leading-relaxed">
              El Proyecto MACTI (Universidad Nacional Autónoma de México) podrá actualizar
              esta Política de Cookies cuando se incorporen cambios técnicos o normativos
              en la plataforma. Para más información sobre el tratamiento de datos
              personales, consulta el{" "}
              <a
                href={PRIVACY_NOTICE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-secondary underline underline-offset-4 hover:text-accent-invert-foreground transition"
              >
                Aviso de Privacidad del Instituto de Geofísica (UNAM)
              </a>
              .
            </p>
          </section>

          <div className="pt-4 border-t border-foreground/15 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-foreground/75">
            <p>Última actualización: 2026</p>
            <Link
              href="/"
              className="font-semibold text-secondary underline underline-offset-4 hover:text-accent-invert-foreground transition"
            >
              Volver al inicio
            </Link>
          </div>
        </article>
      </main>
    </>
  );
}
