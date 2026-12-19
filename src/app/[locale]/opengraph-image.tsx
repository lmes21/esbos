import { ImageResponse } from "next/og";

export const alt = "Esbós";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TAGLINE: Record<string, string> = {
  es: "Libros de arte de estudiantes de Bellas Artes",
  ca: "Llibres d'art d'estudiants de Belles Arts",
};

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        padding: 48,
        background: "linear-gradient(135deg, #7a1650, #b2345f)",
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 64px",
          border: "4px solid rgba(250,246,241,0.55)",
          borderRadius: 32,
          color: "#faf6f1",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 220,
            fontWeight: 700,
            letterSpacing: 8,
            lineHeight: 1,
          }}
        >
          ESBÓS
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 44,
            marginTop: 28,
            opacity: 0.92,
          }}
        >
          {TAGLINE[locale] ?? TAGLINE.es}
        </div>
      </div>
    </div>,
    { ...size },
  );
}