import type { Metadata } from "next";
import { Bai_Jamjuree, Inter, Rajdhani } from "next/font/google";
import "./globals.css";
import { Footer } from "@/shared/components/common/Footer";
import { JsonLd } from "@/shared/components/seo/JsonLd";
import {
  buildCanonicalUrl,
  getMetadataBase,
  getSiteUrl,
  SITE_DEFAULT_TITLE,
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
} from "@/shared/config/seo";
import { Toaster } from "@/shared/shadcn/components/ui/sonner";

const baiJamjuree = Bai_Jamjuree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bai-jamjuree",
});

const rajdhani = Rajdhani({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-rajdhani",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: SITE_DEFAULT_TITLE,
    template: "%s | MACTI",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: SITE_KEYWORDS,
  authors: [{ name: "Proyecto MACTI - UNAM" }],
  creator: "Proyecto MACTI - UNAM",
  publisher: "Universidad Nacional Autónoma de México (UNAM)",
  category: "education",
  alternates: {
    canonical: buildCanonicalUrl("/"),
  },
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: SITE_NAME,
    url: buildCanonicalUrl("/"),
    title: SITE_DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  appleWebApp: {
    title: SITE_NAME,
  },
};

/**
 * Layout raíz de la aplicación que configura fuentes, metadatos globales,
 * datos estructurados JSON-LD institucionales, pie de página y notificaciones.
 *
 * @param props Propiedades con los nodos hijos renderizados por cada ruta.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteUrl = getSiteUrl();
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": `${siteUrl}#organization`,
        name: "MACTI — Universidad Nacional Autónoma de México",
        alternateName: SITE_NAME,
        url: siteUrl,
        description: SITE_DESCRIPTION,
        parentOrganization: {
          "@type": "CollegeOrUniversity",
          name: "Universidad Nacional Autónoma de México",
          url: "https://www.unam.mx",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}#website`,
        name: SITE_NAME,
        url: siteUrl,
        inLanguage: "es-MX",
        description: SITE_DESCRIPTION,
        publisher: {
          "@id": `${siteUrl}#organization`,
        },
      },
    ],
  };

  return (
    <html
      lang="es"
      className={`${baiJamjuree.variable} ${rajdhani.variable} ${inter.variable} scheme-light`}
    >
      <body
        className={`antialiased min-h-screen bg-background text-foreground selection:bg-accent selection:text-accent-foreground`}
      >
        <JsonLd data={structuredData} />
        <div className="flex min-h-screen flex-col items-center justify-between gap-6">
          {children}
          <Footer />
        </div>
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
