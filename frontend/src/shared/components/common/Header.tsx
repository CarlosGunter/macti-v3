import { headers } from "next/headers";
import Link from "next/link";
import UnamLogo from "@/assets/logos/UnamLogo";
import { getAuthInstance } from "@/infra/auth/auth-factory";
import { AutenticatedHeader } from "./AutenticatedHeader";
import { HeaderLogo } from "./HeaderLogo";
import { MobileHeaderMenu } from "./MobileHeaderMenu";
import { UnauthenticatedHeader } from "./UnauthenticatedHeader";

/**
 * Propiedades para el componente Header.
 */
interface HeaderProps {
  /**
   * Identificador del instituto al que pertenece la vista.
   */
  institute: string;
  /**
   * Ruta de inicio general alternativa (por defecto "/").
   */
  homePage?: string;
}

/**
 * Encabezado principal responsivo para las vistas bajo el contexto de un instituto.
 *
 * Muestra el escudo de la UNAM junto al logo de MACTI con redirección dinámica
 * (a `/[institute]` o a `/`), enlaces informativos y controles de sesión
 * adaptados tanto para escritorio como para dispositivos móviles.
 *
 * @param props - Propiedades del componente Header.
 * @returns Elemento del encabezado renderizado en servidor.
 */
export async function Header({ institute, homePage = `/` }: HeaderProps) {
  const auth = getAuthInstance(institute);
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const authenticated = !!session;

  return (
    <header className="relative w-full md:w-11/12 backdrop-blur-md top-0 z-50 border-b-8 border-border">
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
          <HeaderLogo institute={institute} homePage={homePage} />
        </div>

        <nav
          aria-label="Navegación principal"
          className="hidden lg:flex items-center gap-6 text-lg font-medium"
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
            className="hover:text-accent-invert-foreground transition leading-6 whitespace-nowrap"
          >
            Aviso de Privacidad
          </Link>
          {authenticated ? (
            <AutenticatedHeader institute={institute} session={session} />
          ) : (
            <UnauthenticatedHeader institute={institute} />
          )}
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          {authenticated && (
            <AutenticatedHeader institute={institute} session={session} />
          )}
          <MobileHeaderMenu
            institute={institute}
            user={authenticated ? session.user : null}
          />
        </div>
      </div>
    </header>
  );
}
