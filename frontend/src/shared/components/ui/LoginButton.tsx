"use client";

import { Arrow } from "@/assets/icons/arrow";
import { getAuthClient } from "@/infra/auth/auth-client";
import Button from "./Button";

/**
 * Propiedades para el componente LoginButton.
 */
interface LoginButtonProps {
  /**
   * Identificador del instituto asociado al inicio de sesión.
   */
  institute: string;
  /**
   * Clases CSS adicionales para personalizar el botón.
   */
  className?: string;
}

/**
 * Botón principal para iniciar el flujo de autenticación social con Keycloak para un instituto.
 *
 * @param props - Propiedades del botón de inicio de sesión.
 */
export function LoginButton({ institute, className = "" }: LoginButtonProps) {
  return (
    <Button
      type="button"
      onClick={async () => {
        const authClient = getAuthClient(institute);
        await authClient.signIn.social({
          provider: "keycloak",
          callbackURL: `${process.env.NEXT_PUBLIC_APP_URL}/${institute}/perfil`,
        });
      }}
      className={`text-lg sm:text-xl whitespace-nowrap group ${className}`}
    >
      Iniciar sesión
      <Arrow className="w-5 h-5 shrink-0 transform group-hover:translate-x-1 transition-transform" />
    </Button>
  );
}
