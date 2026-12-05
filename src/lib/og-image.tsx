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
          backgroundColor: "#fbf8f3",
          color: "#2e2925",
          fontFamily: "Geist",
          position: "relative",
        }}
      >
        <div style={{ position: "absolute", top: -140, right: -120, width: 520, height: 520, borderRadius: 999, backgroundColor: "#ddd3f1", display: "flex" }} />
        <div style={{ position: "absolute", bottom: -160, right: 220, width: 340, height: 340, borderRadius: 120, backgroundColor: "#cbe9d6", display: "flex" }} />
        <div style={{ position: "absolute", top: 90, right: 330, width: 120, height: 120, borderRadius: 999, backgroundColor: "#f6e6ae", display: "flex" }} />
        <div style={{ position: "absolute", bottom: 60, right: 60, width: 150, height: 150, borderTopLeftRadius: 150, backgroundColor: "#f7d3c3", display: "flex" }} />

        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="64" height="58" viewBox="104 116 256.5 232">
            <path fill="#101f36" d={LOGO_PATHS.shape} />
            <path fill="#2c68f1" d={LOGO_PATHS.bar} />
          </svg>
          <div style={{ fontSize: 36, letterSpacing: -0.5 }}>Polsar Studio</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, letterSpacing: 3, textTransform: "uppercase", color: "#73695f" }}>
            <div style={{ width: 16, height: 16, borderRadius: 999, backgroundColor: "#c8dcf4", border: "1px solid rgba(46,41,37,0.2)" }} />
            {eyebrow}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", fontSize: 80, lineHeight: 1.1, letterSpacing: -2.5, maxWidth: 900 }}>
            <span>{headline}&nbsp;</span>
            <span style={{ backgroundColor: "#f6e6ae", borderRadius: 24, padding: "0 16px" }}>{highlight}</span>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 26, color: "#73695f" }}>
          <div style={{ display: "flex", gap: 28 }}>
            <span>Products</span>
            <span>·</span>
            <span>Agents</span>
            <span>·</span>
            <span>Automation</span>
          </div>
          <div style={{ color: "#2e2925", marginRight: 260 }}>polsar.studio</div>
        </div>
      </div>
    ),
    { ...OG_IMAGE_SIZE, fonts: [{ name: "Geist", data: geistSemiBold, style: "normal", weight: 600 }] },
  );
}
