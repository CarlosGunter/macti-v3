import type { MetadataRoute } from "next";
import { institutes } from "@/shared/config/institutes";
import { buildCanonicalUrl } from "@/shared/config/seo";

/**
 * Genera el mapa del sitio XML (`sitemap.xml`) con las rutas públicas
 * principales y las páginas dinámicas de cada dependencia registrada.
 *
 * @returns Entradas del sitemap con prioridad y frecuencia de cambio.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: buildCanonicalUrl("/"),
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: buildCanonicalUrl("/dependencias"),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: buildCanonicalUrl("/sobre-macti"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: buildCanonicalUrl("/registro"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: buildCanonicalUrl("/registro/profesor"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: buildCanonicalUrl("/politica-de-cookies"),
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const instituteRoutes: MetadataRoute.Sitemap = Object.keys(institutes).map(
    (instituteKey) => ({
      url: buildCanonicalUrl(`/${instituteKey}`),
      lastModified,
      changeFrequency: "daily",
      priority: 0.8,
    }),
  );

  return [...staticRoutes, ...instituteRoutes];
}
