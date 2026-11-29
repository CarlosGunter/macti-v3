"use client";

import { FileText, HelpCircle, LogOut, Menu, User, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { signOutFederatedSession } from "@/infra/auth/auth-session";
import type { InstitutesType } from "@/shared/config/institutes";
import { Avatar, AvatarFallback } from "@/shared/shadcn/components/ui/avatar";
import { Anchor } from "../ui/Anchor";
import { LoginButton } from "../ui/LoginButton";

/**
 * Datos básicos del usuario autenticado mostrados en el menú móvil.
 */
interface MobileHeaderUser {
  /**
   * Nombre completo del usuario.
   */
  name?: string | null;
  /**
   * Correo electrónico del usuario.
   */
  email?: string | null;
}

/**
 * Propiedades para el componente MobileHeaderMenu.
 */
interface MobileHeaderMenuProps {
  /**
   * Identificador del instituto actual.
   */
  institute: InstitutesType;
  /**
   * Datos del usuario autenticado, o null/undefined si no existe sesión activa.
   */
  user?: MobileHeaderUser | null;
}

/**
 * Menú desplegable de navegación para dispositivos móviles y tabletas.
 *
 * Muestra los enlaces informativos y adapta los controles de cuenta
 * según si el usuario se encuentra autenticado o no.
 *
 * @param props - Propiedades del menú móvil del encabezado.
 * @returns Botón disparador y panel desplegable de navegación móvil.
 */
export function MobileHeaderMenu({ institute, user }: MobileHeaderMenuProps) {
  const pathname = usePathname();
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const isOpen = openPathname === pathname;
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  const initials = user?.name
    ? user.name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n.charAt(0)?.toUpperCase() || "")
        .join("") || "NA"
    : "NA";

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPathname(null);
      }
    };

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpenPathname(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="md:hidden">
      <button
        type="button"
        onClick={() => setOpenPathname((prev) => (prev === pathname ? null : pathname))}
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
        className="inline-flex items-center justify-center rounded-lg p-2 text-foreground hover:bg-foreground/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring transition"
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {isOpen && (
        <nav
          id={menuId}
          aria-label="Navegación móvil"
          className="absolute inset-x-0 top-full mt-2 z-50 bg-background/95 backdrop-blur-md border-b-4 border-border shadow-xl px-4 py-4 flex flex-col gap-3"
        >
          {user && (
            <div className="flex items-center gap-3 pb-3 border-b border-foreground/15">
              <Avatar size="default">
                <AvatarFallback className="bg-background-avatar text-foreground-avatar font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-tight truncate">
                  {user.name || "Usuario"}
                </p>
                {user.email && (
                  <p className="text-sm text-muted-foreground leading-tight truncate">
                    {user.email}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1 text-lg font-medium">
            {user && (
              <Link
                href={`/${institute}/perfil`}
                onClick={() => setOpenPathname(null)}
                className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-foreground/10 hover:text-accent-invert-foreground transition"
              >
                <User className="h-5 w-5 shrink-0" />
                <span>Perfil</span>
              </Link>
            )}
            <Link
              href="/sobre-macti"
              onClick={() => setOpenPathname(null)}
              className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-foreground/10 hover:text-accent-invert-foreground transition"
            >
              <HelpCircle className="h-5 w-5 shrink-0" />
              <span>FAQ</span>
            </Link>
            <Link
              href="https://www.geofisica.unam.mx/recursos/docs/IGEF_aviso_privacidad_20190802.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpenPathname(null)}
              className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-foreground/10 hover:text-accent-invert-foreground transition"
            >
              <FileText className="h-5 w-5 shrink-0" />
              <span>Aviso de Privacidad</span>
            </Link>
          </div>

          <div className="pt-3 border-t border-foreground/15">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setOpenPathname(null);
                  signOutFederatedSession({ institute });
                }}
                className="w-full flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-base font-semibold bg-destructive/10 text-destructive hover:bg-destructive/20 transition cursor-pointer"
              >
                <LogOut className="h-5 w-5 shrink-0" />
                <span>Cerrar sesión</span>
              </button>
            ) : (
              <div className="flex flex-col sm:flex-row gap-2 font-bold">
                <Anchor
                  href={`/registro?institute=${institute}`}
                  className="w-full sm:flex-1 py-2.5"
                >
                  Registro
                </Anchor>
                <LoginButton institute={institute} className="w-full sm:flex-1" />
              </div>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
