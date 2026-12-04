import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

const LOGO_PATHS = {
  shape: "M106 118H272C320 118 358.5 158 358.5 208.5C358.5 259 320 299.5 272 299.5H208L262 249H268C287 249 299.5 233 299.5 213.5C299.5 194 287 178.5 268 178.5H164.5Z",
  bar: "M205 213.5H239.5V251.5L136 346V281.5Z",
};

const geistSemiBold = await readFile(join(process.cwd(), "assets/Geist-SemiBold.ttf"));

export function renderOgImage({ eyebrow, headline, highlight }: { eyebrow: string; headline: string; highlight: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: "#0a1222",
          backgroundImage: "radial-gradient(circle at 12% 0%, rgba(44,104,241,0.55), transparent 45%), radial-gradient(circle at 95% 15%, rgba(139,92,246,0.45), transparent 40%), radial-gradient(circle at 80% 110%, rgba(34,211,238,0.35), transparent 45%)",
          color: "white",
          fontFamily: "Geist",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="64" height="58" viewBox="104 116 256.5 232">
            <path fill="#ffffff" d={LOGO_PATHS.shape} />
            <path fill="#2c68f1" d={LOGO_PATHS.bar} />
          </svg>
          <div style={{ fontSize: 36, letterSpacing: -0.5 }}>Polsar Studio</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, alignSelf: "flex-start", padding: "8px 18px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.18)", backgroundColor: "rgba(255,255,255,0.06)", fontSize: 24, color: "#cbd5e1" }}>
            <div style={{ width: 10, height: 10, borderRadius: 999, backgroundColor: "#2c68f1" }} />
            {eyebrow}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", fontSize: 80, lineHeight: 1.05, letterSpacing: -2.5, maxWidth: 980 }}>
            <span>{headline}&nbsp;</span>
            <span style={{ backgroundImage: "linear-gradient(90deg, #5b8cff, #a78bfa 55%, #22d3ee)", backgroundClip: "text", color: "transparent" }}>{highlight}</span>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 26, color: "#94a3b8" }}>
          <div style={{ display: "flex", gap: 28 }}>
            <span>Products</span>
            <span style={{ color: "#475569" }}>·</span>
            <span>Agents</span>
            <span style={{ color: "#475569" }}>·</span>
            <span>Automation</span>
          </div>
          <div style={{ color: "#e2e8f0" }}>polsar.studio</div>
        </div>
      </div>
    ),
    { ...OG_IMAGE_SIZE, fonts: [{ name: "Geist", data: geistSemiBold, style: "normal", weight: 600 }] },
  );
}
