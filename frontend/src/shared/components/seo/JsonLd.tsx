import type { ReactNode } from "react";

interface JsonLdProps {
  /** Objeto de datos estructurados compatible con Schema.org. */
  data: Record<string, unknown>;
}

/**
 * Renderiza un bloque de datos estructurados JSON-LD (`application/ld+json`)
 * escapando caracteres `<` para prevenir inyección HTML.
 *
 * @param props Propiedades con el payload estructurado de Schema.org.
 * @returns Elemento `<script>` con el JSON serializado.
 */
export function JsonLd({ data }: JsonLdProps): ReactNode {
  const serialized = JSON.stringify(data).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: Contenido JSON-LD serializado de forma segura escapando '<'.
      dangerouslySetInnerHTML={{ __html: serialized }}
    />
  );
}
