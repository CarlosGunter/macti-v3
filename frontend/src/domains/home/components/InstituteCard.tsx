"use client";

import type { StaticImageData } from "next/image";
import Image from "next/image";
import Link from "next/link";

interface InstituteCardProps {
  /** Nombre visible del instituto o dependencia. */
  name: string;
  /** Ruta de navegación hacia el catálogo del instituto. */
  details: string;
  /** Imagen representativa del instituto. */
  image: StaticImageData;
  /** Índice en la grilla para calcular el retraso escalonado de entrada. */
  index?: number;
}

/**
 * Tarjeta interactiva para mostrar un instituto o dependencia y navegar a su vista.
 *
 * @param props Propiedades del instituto (`name`, `details`, `image` e `index`).
 */
export default function InstituteCard({
  name,
  details,
  image,
  index = 0,
}: InstituteCardProps) {
  const delayMs = index * 60;

  return (
    <article
      className="animate-in fade-in zoom-in-95 slide-in-from-bottom-4 duration-500 ease-out fill-mode-both motion-reduce:animate-none"
      style={
        {
          "--tw-animation-delay": `${delayMs}ms`,
          animationDelay: `${delayMs}ms`,
        } as React.CSSProperties
      }
    >
      <Link
        href={details}
        className="group block border border-background rounded-2xl overflow-hidden  hover:shadow-md transition-all group shadow-xl flex-col h-full transform hover:-translate-y-1 hover:border-border duration-200 text-card-foreground bg-card hover:bg-accent/50"
      >
        <div className="w-full h-62.5 overflow-hidden flex items-center justify-center">
          <Image
            src={image}
            alt={`Imagen representativa de ${name}`}
            className="h-full w-full object-cover group-hover:saturate-150 transition-all"
          />
        </div>
        <div className="border-t border-[#0a231c]/20 p-4 text-center transition-colors">
          <h2 className="text-sm font-semibold tracking-wide">{name}</h2>
        </div>
      </Link>
    </article>
  );
}
