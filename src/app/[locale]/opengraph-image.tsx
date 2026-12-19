import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Esbós";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const COPY: Record<
  string,
  { a: string; b: string; sub: string; chips: string[] }
> = {
  es: {
    a: "TU LIBRO DE",
    b: "arte",
    sub: "La red social de estudiantes de Bellas Artes",
    chips: ["Pintura", "Escultura", "Ilustración", "Fotografía"],
  },
  ca: {
    a: "EL TEU LLIBRE",
    b: "d'art",
    sub: "La xarxa social d'estudiants de Belles Arts",
    chips: ["Pintura", "Escultura", "Il·lustració", "Fotografia"],
  },
};

const font = (file: string) =>
  readFile(join(process.cwd(), "src", "assets", "fonts", file));

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const c = COPY[locale] ?? COPY.es;

  const [anton, yellowtail, inter] = await Promise.all([
    font("anton-latin-400-normal.woff"),
    font("yellowtail-latin-400-normal.woff"),
    font("inter-latin-500-normal.woff"),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: "#faf6f1",
        fontFamily: "Inter",
      }}
    >
      {/* Columna izquierda */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 720,
          padding: "60px 0 60px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontFamily: "Anton",
            fontSize: 52,
            letterSpacing: 3,
            color: "#7a1650",
          }}
        >
          ESBÓS
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontFamily: "Anton",
              fontSize: 100,
              lineHeight: 1,
              color: "#1a1216",
            }}
          >
            {c.a}
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: "Yellowtail",
              fontSize: 190,
              lineHeight: 1,
              marginTop: -4,
              color: "#7a1650",
            }}
          >
            {c.b}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 14,
              maxWidth: 600,
              fontSize: 30,
              color: "#5b4f55",
            }}
          >
            {c.sub}
          </div>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          {c.chips.map((chip) => (
            <div
              key={chip}
              style={{
                display: "flex",
                padding: "10px 22px",
                borderRadius: 999,
                background: "#f1dce6",
                color: "#5e0f3d",
                fontSize: 22,
              }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>

      {/* Tarjetas decorativas */}
      <div
        style={{
          display: "flex",
          position: "absolute",
          left: 690,
          top: 50,
          width: 470,
          height: 530,
        }}
      >
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: 150,
            top: 10,
            width: 270,
            height: 360,
            borderRadius: 32,
            background: "#f1dce6",
            transform: "rotate(9deg)",
          }}
        />
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: 20,
            top: 120,
            width: 270,
            height: 360,
            borderRadius: 32,
            background: "linear-gradient(160deg, #7a1650, #b2345f)",
            transform: "rotate(-8deg)",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            position: "absolute",
            left: 85,
            top: 70,
            width: 300,
            height: 400,
            padding: 16,
            borderRadius: 32,
            background: "#fffdfa",
            border: "2px solid #e5d8cc",
            boxShadow: "0 24px 60px rgba(122,22,80,0.28)",
            transform: "rotate(2deg)",
          }}
        >
          <div
            style={{
              display: "flex",
              position: "relative",
              height: 290,
              borderRadius: 22,
              overflow: "hidden",
              background: "linear-gradient(160deg, #f1dce6, #d97a9c)",
            }}
          >
            <div
              style={{
                display: "flex",
                position: "absolute",
                left: 160,
                top: 36,
                width: 76,
                height: 76,
                borderRadius: 999,
                background: "#faf6f1",
              }}
            />
            <div
              style={{
                display: "flex",
                position: "absolute",
                left: -50,
                top: 170,
                width: 280,
                height: 280,
                borderRadius: 999,
                background: "#7a1650",
              }}
            />
            <div
              style={{
                display: "flex",
                position: "absolute",
                left: 120,
                top: 200,
                width: 280,
                height: 280,
                borderRadius: 999,
                background: "#5e0f3d",
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: 22,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  display: "flex",
                  width: 150,
                  height: 14,
                  borderRadius: 7,
                  background: "#1a1216",
                }}
              />
              <div
                style={{
                  display: "flex",
                  width: 96,
                  height: 10,
                  marginTop: 10,
                  borderRadius: 5,
                  background: "#e5d8cc",
                }}
              />
            </div>
            <div
              style={{
                display: "flex",
                width: 38,
                height: 38,
                borderRadius: 999,
                background: "linear-gradient(90deg, #7a1650, #b2345f)",
              }}
            />
          </div>
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Anton", data: anton, weight: 400, style: "normal" },
        { name: "Yellowtail", data: yellowtail, weight: 400, style: "normal" },
        { name: "Inter", data: inter, weight: 500, style: "normal" },
      ],
    },
  );
}