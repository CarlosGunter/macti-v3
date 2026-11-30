import type { Metadata } from "next";
import InstituteCard from "@/domains/home/components/InstituteCard";
import { HeaderBasic } from "@/shared/components/common/HeaderBasic";
import { JsonLd } from "@/shared/components/seo/JsonLd";
import { institutes } from "@/shared/config/institutes";
import { buildCanonicalUrl } from "@/shared/config/seo";

const PAGE_TITLE = "Dependencias";
const PAGE_DESCRIPTION =
  "Explora las facultades, institutos y escuelas nacionales de la UNAM disponibles en MACTI para acceder a sus cursos, Moodle y JupyterHub.";
const CANONICAL_URL = buildCanonicalUrl("/dependencias");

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

/**
 * Directorio público de dependencias e institutos participantes en MACTI.
 */
export default function Dependencias() {
  const instituteEntries = Object.entries(institutes);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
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
      },
      {
        "@type": "ItemList",
        name: "Dependencias de la UNAM en MACTI",
        description: PAGE_DESCRIPTION,
        itemListElement: instituteEntries.map(([key, institute], index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: institute.name,
          url: buildCanonicalUrl(`/${key}`),
        })),
      },
    ],
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <HeaderBasic />
      <div className="max-w-11/12 mx-auto px-2 md:px-0 w-full">
        <main className="grid gap-6 w-full">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Explorar Dependencias
          </h1>
          <section className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
            {instituteEntries.map(([key, institute], index) => (
              <InstituteCard key={key} index={index} {...institute} />
            ))}
          </section>
        </main>
      </div>
    </>
  );
}
