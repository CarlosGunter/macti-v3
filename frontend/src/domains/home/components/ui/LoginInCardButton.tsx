"use client";

import { getAuthClient } from "@/infra/auth/auth-client";
import type { InstitutesType } from "@/shared/config/institutes";

/**
 * Botón compacto para iniciar sesión con Keycloak dentro de una tarjeta de instituto.
 *
 * @param props Identificador del instituto asociado al inicio de sesión.
 */
export function LoginCardButton({ institute }: { institute: InstitutesType }) {
  const authClient = getAuthClient(institute);

  return (
    <button
      type="button"
      className="px-4 py-2 rounded-sm bg-black/40 hover:bg-black/70 active:bg-black/90 transition-colors duration-200 cursor-pointer pointer-events-auto"
      onClick={(e) => {
        e.preventDefault();
        authClient.signIn.social({
          provider: "keycloak",
          callbackURL: `${process.env.NEXT_PUBLIC_APP_URL}/${institute}/perfil`,
        });
      }}
    >
      Iniciar sesión
    </button>
  );
}
