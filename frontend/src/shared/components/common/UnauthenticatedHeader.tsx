import { Anchor } from "../ui/Anchor";
import { LoginButton } from "../ui/LoginButton";

/**
 * Propiedades para el componente UnauthenticatedHeader.
 */
interface UnauthenticatedHeaderProps {
  /**
   * Identificador del instituto actual.
   */
  institute: string;
}

/**
 * Controles de acceso (registro e inicio de sesión) mostrados cuando el usuario no está autenticado.
 *
 * @param props - Propiedades del encabezado para usuarios no autenticados.
 */
export function UnauthenticatedHeader({ institute }: UnauthenticatedHeaderProps) {
  return (
    <div className="flex items-center gap-2 font-bold">
      <Anchor href={`/registro?institute=${institute}`} className="whitespace-nowrap">
        Registro
      </Anchor>
      <LoginButton institute={institute} />
    </div>
  );
}
