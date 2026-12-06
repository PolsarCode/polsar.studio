import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

const LOGO_PATHS = {
  shape: "M106 118H272C320 118 358.5 158 358.5 208.5C358.5 259 320 299.5 272 299.5H208L262 249H268C287 249 299.5 233 299.5 213.5C299.5 194 287 178.5 268 178.5H164.5Z",
  bar: "M205 213.5H239.5V251.5L136 346V281.5Z",
};

const COLORS = {
  background: "#fbf8f3",
  foreground: "#2e2925",
  muted: "#73695f",
  line: "#e9e1d6",
  ink: "#101f36",
  brand: "#2c68f1",
  sky: "#c8dcf4",
  mint: "#cbe9d6",
  grape: "#ddd3f1",
  coral: "#f7d3c3",
  sun: "#f6e6ae",
  rose: "#f3cfd8",
};

type Pastel = "sky" | "mint" | "grape" | "coral" | "sun" | "rose";

export const OG_PALETTES: Record<string, [Pastel, Pastel, Pastel, Pastel, Pastel]> = {
  home: ["sky", "coral", "mint", "sun", "grape"],
  services: ["sky", "mint", "rose", "grape", "sun"],
  approach: ["mint", "sun", "sky", "coral", "grape"],
  team: ["rose", "grape", "mint", "sky", "coral"],
  openSource: ["sun", "coral", "sky", "mint", "rose"],
  contact: ["grape", "sun", "sky", "rose", "mint"],
};

const [geistSemiBold, frauncesMedium, frauncesMediumItalic] = await Promise.all([
  readFile(join(process.cwd(), "assets/Geist-SemiBold.ttf")),
  readFile(join(process.cwd(), "assets/Fraunces-Medium.woff")),
  readFile(join(process.cwd(), "assets/Fraunces-MediumItalic.woff")),
]);

function LogoMark({ size, color = COLORS.ink }: { size: number; color?: string }) {
  return (
    <svg width={size} height={size * (232 / 256.5)} viewBox="104 116 256.5 232">
      <path fill={color} d={LOGO_PATHS.shape} />
      <path fill={COLORS.brand} d={LOGO_PATHS.bar} />
    </svg>
  );
}

function Mosaic({ palette }: { palette: [Pastel, Pastel, Pastel, Pastel, Pastel] }) {
  const tile = 132;
  const gap = 14;
  const big = tile * 2 + gap;
  const [first, second, third, fourth, fifth] = palette.map((name) => COLORS[name]);
  const at = (column: number, row: number) => ({ position: "absolute" as const, left: column * (tile + gap), top: row * (tile + gap) });
  return (
    <div style={{ position: "relative", display: "flex", width: big + gap + tile, height: big + gap + tile }}>
      <div style={{ ...at(0, 0), width: big, height: big, borderRadius: 44, backgroundColor: first, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -60, bottom: -60, width: 200, height: 200, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.4)", display: "flex" }} />
        <div style={{ position: "absolute", left: -30, top: -30, width: 110, height: 110, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.3)", display: "flex" }} />
        <div style={{ width: 150, height: 150, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.75)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <LogoMark size={86} />
        </div>
      </div>
      <div style={{ ...at(2, 0), width: tile, height: tile, borderTopLeftRadius: tile, backgroundColor: second, display: "flex" }} />
      <div style={{ ...at(2, 1), width: tile, height: tile, borderRadius: 999, backgroundColor: third, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 52, height: 52, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.6)", display: "flex" }} />
      </div>
      <div style={{ ...at(0, 2), width: tile, height: tile, borderRadius: 36, backgroundColor: fourth, display: "flex", transform: "rotate(-8deg)" }} />
      <div style={{ ...at(1, 2), width: tile, height: tile, borderRadius: 999, borderTopLeftRadius: 0, backgroundColor: fifth, display: "flex" }} />
      <div style={{ ...at(2, 2), width: tile, height: tile, borderRadius: 36, borderBottomRightRadius: tile, backgroundColor: second, display: "flex", opacity: 0.7 }} />
    </div>
  );
}

export function renderOgImage({ eyebrow, headline, highlight, palette = OG_PALETTES.home }: { eyebrow: string; headline: string; highlight: string; palette?: [Pastel, Pastel, Pastel, Pastel, Pastel] }) {
  const accent = COLORS[palette[0]];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: COLORS.background,
          backgroundImage: `radial-gradient(circle at 0% 0%, ${accent} 0%, ${accent}00 42%), radial-gradient(circle at 55% 125%, ${COLORS[palette[4]]} 0%, ${COLORS[palette[4]]}00 38%)`,
          color: COLORS.foreground,
          fontFamily: "Geist",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 740, padding: "60px 0 56px 72px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <LogoMark size={52} />
            <div style={{ fontFamily: "Fraunces", fontSize: 32 }}>Polsar Studio</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 20, letterSpacing: 4, textTransform: "uppercase", color: COLORS.muted }}>
              <div style={{ width: 18, height: 18, borderRadius: 999, backgroundColor: accent, border: "1.5px solid rgba(46,41,37,0.25)", display: "flex" }} />
              {eyebrow}
            </div>
            <div style={{ display: "flex", flexDirection: "column", fontFamily: "Fraunces", fontSize: 66, lineHeight: 1.06, letterSpacing: -1.5 }}>
              <span>{headline}</span>
              <span style={{ fontStyle: "italic", backgroundImage: `linear-gradient(transparent 62%, ${COLORS[palette[3]]} 62%, ${COLORS[palette[3]]} 92%, transparent 92%)`, alignSelf: "flex-start", padding: "0 6px", marginLeft: -6 }}>{highlight}</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 20, color: COLORS.muted }}>
            <div style={{ display: "flex", padding: "10px 22px", borderRadius: 999, backgroundColor: COLORS.foreground, color: COLORS.background }}>polsar.studio</div>
            <span>AI products · Agents · Automation</span>
          </div>
        </div>

        <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", paddingRight: 36 }}>
          <Mosaic palette={palette} />
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      fonts: [
        { name: "Geist", data: geistSemiBold, style: "normal", weight: 600 },
        { name: "Fraunces", data: frauncesMedium, style: "normal", weight: 500 },
        { name: "Fraunces", data: frauncesMediumItalic, style: "italic", weight: 500 },
      ],
    },
  );
}
