import { ImageResponse } from "next/og";

export const alt = "Aniket Hubballi — AI & Full-Stack Developer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 68px",
          backgroundColor: "#0b1a3a",
          backgroundImage:
            "radial-gradient(rgba(255, 255, 255, 0.14) 2px, transparent 2px)",
          backgroundSize: "24px 24px",
          color: "#f2f5ff",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 28,
            fontWeight: 500,
            color: "#f2f5ff",
            letterSpacing: "-0.01em",
          }}
        >
          [ aniket ]
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 96,
              fontWeight: 700,
              lineHeight: 1,
              color: "#ffffff",
              letterSpacing: "0.04em",
            }}
          >
            ANIKET HUBBALLI
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 30,
              color: "#cbd5e1",
              lineHeight: 1.4,
            }}
          >
            AI &amp; full-stack developer · CS @ BMSIT, Bengaluru
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 22,
            color: "#94a3b8",
          }}
        >
          anii-sigma.vercel.app
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
