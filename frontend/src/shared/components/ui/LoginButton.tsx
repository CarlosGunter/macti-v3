"use client";

import { Arrow } from "@/assets/icons/arrow";
import { getAuthClient } from "@/infra/auth/auth-client";
import Button from "./Button";

/**
 * Botón principal para iniciar el flujo de autenticación social con Keycloak para un instituto.
 *
 * @param props Identificador del instituto asociado al inicio de sesión.
 */
export function LoginButton({ institute }: { institute: string }) {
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
      className="text-xl group"
    >
      Iniciar sesión
      <Arrow className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
    </Button>
  );
}
