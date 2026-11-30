import type { MetadataRoute } from "next";
import { getSitePathPrefix, getSiteUrl } from "@/shared/config/seo";

/**
 * Genera el archivo `robots.txt` indicando las rutas públicas permitidas
 * y bloqueando el rastreo de APIs y rutas autenticadas o transaccionales.
 *
 * @returns Reglas de rastreo para buscadores.
 */
export default function robots(): MetadataRoute.Robots {
  const prefix = getSitePathPrefix();
  const privatePaths = [
    "/api/",
    "/*/perfil",
    "/*/*/solicitudes",
    "/registro/confirmacion",
  ];

  const disallow = prefix
    ? [...privatePaths, ...privatePaths.map((path) => `${prefix}${path}`)]
    : privatePaths;

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow,
      },
    ],
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
