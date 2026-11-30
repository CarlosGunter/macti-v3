import { ImageResponse } from "next/og";

/** Texto alternativo descriptivo para la imagen Open Graph. */
export const alt = "MACTI — Plataforma de Materiales Didácticos Interactivos de la UNAM";

/** Dimensiones estándar recomendadas para Open Graph y tarjetas sociales. */
export const size = {
  width: 1200,
  height: 630,
};

/** Formato MIME de la imagen generada. */
export const contentType = "image/png";

/**
 * Genera dinámicamente la imagen Open Graph (1200×630) de la plataforma MACTI
 * utilizando la identidad cromática institucional.
 *
 * @returns Respuesta de imagen PNG generada con `next/og`.
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#0b2027",
        color: "#ffffff",
        padding: "64px 72px",
        fontFamily: "sans-serif",
        borderBottom: "14px solid #d9a500",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            backgroundColor: "#013b75",
            color: "#ffffff",
            padding: "10px 22px",
            borderRadius: "9999px",
            border: "2px solid #d9a500",
            fontSize: "22px",
            fontWeight: 700,
            letterSpacing: "0.06em",
          }}
        >
          <span>UNAM · PROYECTO MACTI</span>
        </div>

        <div
          style={{
            display: "flex",
            color: "#e3f8cf",
            fontSize: "22px",
            fontWeight: 600,
          }}
        >
          <span>Educación Interactiva</span>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "22px",
          maxWidth: "980px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: "76px",
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            color: "#ffffff",
          }}
        >
          <span>MACTI</span>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: "34px",
            fontWeight: 600,
            lineHeight: 1.3,
            color: "#e3f8cf",
          }}
        >
          <span>
            Materiales didácticos interactivos y cursos para dependencias de la UNAM
          </span>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          borderTop: "1px solid rgba(227, 248, 207, 0.25)",
          paddingTop: "24px",
          fontSize: "22px",
          color: "#cbd5e1",
        }}
      >
        <span>Análisis Numérico · Ecuaciones Diferenciales · Cómputo Científico</span>
        <span style={{ color: "#d9a500", fontWeight: 700 }}>Moodle & JupyterHub</span>
      </div>
    </div>,
    {
      ...size,
    },
  );
}
