import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ListInstituteCourses from "@/domains/courses/components/ListInstituteCourses";
import { JsonLd } from "@/shared/components/seo/JsonLd";
import { institutes } from "@/shared/config/institutes";
import { buildCanonicalUrl, NO_INDEX_ROBOTS } from "@/shared/config/seo";

export const revalidate = 3600; // 1 hora en segundos

interface InstitutePageProps {
  params: Promise<{
    institute: string;
  }>;
}

/**
 * Genera metadatos SEO dinámicos (título, descripción, URL canónica y etiquetas sociales)
 * para la página pública de cada instituto o dependencia.
 *
 * @param props Propiedades con el parámetro de ruta `institute`.
 * @returns Metadatos de Next.js adaptados a la dependencia solicitada.
 */
export async function generateMetadata({
  params,
}: InstitutePageProps): Promise<Metadata> {
  const { institute } = await params;
  const currentInstitute = institutes[institute];

  if (!currentInstitute) {
    return {
      title: "Dependencia no encontrada",
      robots: NO_INDEX_ROBOTS,
    };
  }

  const canonicalUrl = buildCanonicalUrl(`/${institute}`);

  return {
    title: currentInstitute.name,
    description: currentInstitute.description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${currentInstitute.name} | MACTI`,
      description: currentInstitute.description,
      url: canonicalUrl,
    },
    twitter: {
      title: `${currentInstitute.name} | MACTI`,
      description: currentInstitute.description,
    },
  };
}

type InstituteStaticParams = {
  institute: string;
};

/**
 * Define las rutas estáticas pre-renderizadas para todas las dependencias configuradas.
 *
 * @returns Arreglo de parámetros `institute` válidos.
 */
export async function generateStaticParams(): Promise<InstituteStaticParams[]> {
  return Object.keys(institutes).map((institute) => ({
    institute,
  }));
}

/**
 * Página pública del catálogo de cursos y recursos de una dependencia en MACTI.
 *
 * @param props Propiedades con el parámetro de ruta `institute`.
 */
export default async function InstitutePage({ params }: InstitutePageProps) {
  const { institute } = await params;
  const currentInstitute = institutes[institute];

  if (!currentInstitute) notFound();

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
        name: "Dependencias",
        item: buildCanonicalUrl("/dependencias"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: currentInstitute.name,
        item: buildCanonicalUrl(`/${institute}`),
      },
    ],
  };

  return (
    <div className="grid gap-6">
      <JsonLd data={structuredData} />
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
        Explorar Cursos de {currentInstitute.name}
      </h1>

      <ListInstituteCourses institute={institute} />
    </div>
  );
}
