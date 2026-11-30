import type { StaticImageData } from "next/image";
import cuantico from "@/assets/image/institutes/cuantico.webp";
import encit from "@/assets/image/institutes/encit.webp";
import enes_jur from "@/assets/image/institutes/enes_jur.webp";
import enes_m from "@/assets/image/institutes/enes_m.webp";
import hpc from "@/assets/image/institutes/hpc.webp";
import ier from "@/assets/image/institutes/ier.webp";
import principal from "@/assets/images/CU_Rectoria.webp";
import ciencias from "@/assets/images/Facultad_de_Ciencias.png";
import ingenieria from "@/assets/images/Facultad_de_Ingenieria.jpg";
import igf from "@/assets/images/Igef_.png";

type Institute = {
  /** Nombre legible de la dependencia o instituto. */
  name: string;
  /** Descripción breve orientada a SEO para la página del instituto. */
  description: string;
  /** Enlace externo a la instancia de Moodle correspondiente. */
  moodle: string;
  /** Enlace externo a la instancia de JupyterHub correspondiente. */
  jupyter: string;
  /** Ruta interna dentro de MACTI para acceder al catálogo de cursos. */
  details: string;
  /** Imagen representativa de la dependencia. */
  image: StaticImageData;
};

/**
 * Catálogo de dependencias e institutos participantes en la plataforma MACTI.
 */
export const institutes: Record<string, Institute> = {
  principal: {
    name: "Principal",
    description:
      "Explora los cursos, materiales didácticos interactivos y recursos en Moodle y JupyterHub del nodo Principal de MACTI UNAM.",
    moodle: "https://tlapoa.lamod.unam.mx/lmsier",
    jupyter: "https://tlapoa.lamod.unam.mx/hubier/hub",
    details: "/principal",
    image: principal,
  },
  cuantico: {
    name: "Escuela de Cómputo Cuántico",
    description:
      "Accede a cursos y materiales interactivos de la Escuela de Cómputo Cuántico en MACTI UNAM con integración a Moodle y JupyterHub.",
    moodle: "https://moodle.org",
    jupyter: "https://jupyter.org",
    details: "/cuantico",
    image: cuantico,
  },
  ciencias: {
    name: "Facultad de Ciencias",
    description:
      "Descubre cursos y cuadernos interactivos de la Facultad de Ciencias de la UNAM en MACTI para Análisis Numérico, Ecuaciones Diferenciales y más.",
    moodle: "https://moodle.org",
    jupyter: "https://jupyter.org",
    details: "/ciencias",
    image: ciencias,
  },
  ingenieria: {
    name: "Facultad de Ingeniería",
    description:
      "Consulta los cursos y recursos prácticos de la Facultad de Ingeniería de la UNAM disponibles en la plataforma educativa MACTI.",
    moodle: "https://moodle.org",
    jupyter: "https://jupyter.org",
    details: "/ingenieria",
    image: ingenieria,
  },
  encit: {
    name: "ENCiT",
    description:
      "Explora el catálogo de cursos y materiales didácticos de la Escuela Nacional de Ciencias de la Tierra (ENCiT) en MACTI UNAM.",
    moodle: "https://moodle.org",
    jupyter: "https://jupyter.org",
    details: "/encit",
    image: encit,
  },
  ier: {
    name: "IER",
    description:
      "Accede a cursos y herramientas de aprendizaje del Instituto de Energías Renovables (IER) de la UNAM en la plataforma MACTI.",
    moodle: "https://moodle.org",
    jupyter: "https://jupyter.org",
    details: "/ier",
    image: ier,
  },
  enes_m: {
    name: "ENES Morelia",
    description:
      "Encuentra los cursos y materiales interactivos de la ENES Unidad Morelia de la UNAM en MACTI con acceso a Moodle y JupyterHub.",
    moodle: "https://moodle.org",
    jupyter: "https://jupyter.org",
    details: "/enes_m",
    image: enes_m,
  },
  hpc: {
    name: "Cursos HPC",
    description:
      "Aprende cómputo de alto rendimiento con los cursos HPC, prácticas y cuadernos interactivos de MACTI UNAM.",
    moodle: "https://moodle.org",
    jupyter: "https://jupyter.org",
    details: "/hpc",
    image: hpc,
  },
  igf: {
    name: "Instituto de Geofísica",
    description:
      "Explora los cursos y materiales didácticos del Instituto de Geofísica de la UNAM en MACTI, con soporte para Moodle y JupyterHub.",
    moodle: "https://moodle.org",
    jupyter: "https://jupyter.org",
    details: "/igf",
    image: igf,
  },
  enes_jur: {
    name: "ENES Juriquilla",
    description:
      "Consulta la oferta de cursos y recursos educativos de la ENES Juriquilla de la UNAM disponibles en la plataforma MACTI.",
    moodle: "https://moodle.org",
    jupyter: "https://jupyter.org",
    details: "/enes_jur",
    image: enes_jur,
  },
};

export type InstitutesType = keyof typeof institutes;
