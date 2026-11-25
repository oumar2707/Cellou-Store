import { ImageResponse } from "next/og";
import { STORE } from "../utils/site";

// Image affichée lors d'un partage du site (WhatsApp, Facebook...)
export const alt = `${STORE.name} — ${STORE.slogan}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #0a1f44 0%, #0b2f7a 55%, #0057ff 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 24,
              background: "#0057ff",
              border: "4px solid rgba(255,255,255,0.6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 44,
              fontWeight: 800,
            }}
          >
            CS
          </div>
          <div style={{ fontSize: 84, fontWeight: 800 }}>{STORE.name}</div>
        </div>
        <div style={{ fontSize: 44, marginTop: 40, color: "#bfe0ff", fontWeight: 700 }}>{STORE.slogan}</div>
        <div style={{ fontSize: 34, marginTop: 20 }}>{STORE.tagline}</div>
        <div style={{ display: "flex", fontSize: 28, marginTop: 50, color: "#d6e6ff" }}>
          {`Smartphones • Ordinateurs • Accessoires — Marché Central de ${STORE.city}`}
        </div>
      </div>
    ),
    { ...size }
  );
}
