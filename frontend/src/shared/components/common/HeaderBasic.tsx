import Link from "next/link";
import { MACTILogo } from "@/assets/logos/MactiLogo";
import UnamLogo from "@/assets/logos/UnamLogo";

/**
 * Encabezado básico institucional para vistas generales sin contexto de instituto ni sesión.
 *
 * Muestra el escudo de la UNAM junto al logo de MACTI con enlace a la página principal
 * y los enlaces informativos generales.
 *
 * @returns Elemento del encabezado básico.
 */
export function HeaderBasic() {
  return (
    <header className="w-full md:w-11/12 backdrop-blur-md top-0 z-50 border-b-8 border-border">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 sm:gap-4 md:gap-6 px-4 py-3 md:px-6 md:py-4 lg:px-8">
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <a
            href="https://www.unam.mx/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ir al sitio oficial de la UNAM"
            className="shrink-0 transform hover:-translate-y-0.5 duration-200"
          >
            <UnamLogo
              role="img"
              aria-label="Escudo UNAM"
              className="h-9 sm:h-11 md:h-12 w-auto"
            />
          </a>
          <span
            className="h-7 sm:h-9 w-px bg-foreground/20 shrink-0"
            aria-hidden="true"
          />
          <Link
            href="/"
            aria-label="Ir a la página principal"
            className="w-24 sm:w-32 md:w-37.5 shrink-0 transform hover:-translate-y-0.5 duration-200"
          >
            <MACTILogo className="w-full h-auto" />
          </Link>
        </div>
        <nav
          aria-label="Navegación principal"
          className="text-base sm:text-lg font-medium flex items-center gap-3 sm:gap-4 md:gap-6"
        >
          <Link
            href="/sobre-macti"
            className="hover:text-accent-invert-foreground transition whitespace-nowrap"
          >
            FAQ
          </Link>
          <Link
            href="https://www.geofisica.unam.mx/recursos/docs/IGEF_aviso_privacidad_20190802.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-accent-invert-foreground transition leading-5 sm:leading-6 w-min sm:w-auto sm:whitespace-nowrap"
          >
            Aviso de Privacidad
          </Link>
        </nav>
      </div>
    </header>
  );
}
