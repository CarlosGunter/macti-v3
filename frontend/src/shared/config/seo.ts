import type { Metadata } from "next";

/** Nombre oficial de la plataforma. */
export const SITE_NAME = "MACTI";

/** Título por defecto para la página principal y metadatos globales. */
export const SITE_DEFAULT_TITLE = "MACTI | Plataforma Educativa de la UNAM";

/** Descripción institucional base utilizada en metadatos SEO y tarjetas sociales. */
export const SITE_DESCRIPTION =
  "MACTI es una plataforma educativa de la UNAM que alberga materiales didácticos interactivos, ejemplos prácticos y cursos de Análisis Numérico, Ecuaciones Diferenciales, cómputo científico y más.";

/** Palabras clave principales para indexación semántica. */
export const SITE_KEYWORDS = [
  "MACTI",
  "UNAM",
  "materiales didácticos",
  "educación superior",
  "Análisis Numérico",
  "Ecuaciones Diferenciales",
  "JupyterHub",
  "Moodle",
  "cómputo científico",
  "cursos UNAM",
];

/** Configuración de robots para bloquear la indexación de rutas privadas o transaccionales. */
export const NO_INDEX_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
};

/**
 * Obtiene la URL pública base del sitio a partir de `NEXT_PUBLIC_APP_URL`
 * (la cual ya incluye el `basePath` si aplica), sin barra diagonal final.
 *
 * @returns URL pública normalizada del sitio.
 */
export function getSiteUrl(): string {
  const rawUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!rawUrl) {
    return "http://localhost:3000";
  }
  return rawUrl.replace(/\/+$/, "");
}

/**
 * Construye el objeto `URL` requerido por `metadataBase` de Next.js.
 *
 * @returns Instancia `URL` de la raíz del sitio con barra diagonal final.
 */
export function getMetadataBase(): URL {
  return new URL(`${getSiteUrl()}/`);
}

/**
 * Construye una URL canónica absoluta conservando cualquier subruta configurada
 * en `NEXT_PUBLIC_APP_URL` (por ejemplo `/macti`).
 *
 * @param path Ruta relativa dentro de la aplicación (p. ej. `"/dependencias"`).
 * @returns URL absoluta lista para `alternates.canonical`, `openGraph.url` y `sitemap`.
 */
export function buildCanonicalUrl(path: string): string {
  const baseUrl = getSiteUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (normalizedPath === "/") {
    return baseUrl;
  }
  return `${baseUrl}${normalizedPath.replace(/\/+$/, "")}`;
}

/**
 * Extrae el prefijo de ruta de `NEXT_PUBLIC_APP_URL` (si existe) para generar
 * reglas de `robots.txt` coherentes en despliegues bajo subruta.
 *
 * @returns Prefijo de ruta sin barra final (o cadena vacía si está en raíz).
 */
export function getSitePathPrefix(): string {
  try {
    return new URL(getSiteUrl()).pathname.replace(/\/+$/, "");
  } catch {
    return "";
  }
}
