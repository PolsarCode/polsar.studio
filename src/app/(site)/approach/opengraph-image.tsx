import { OG_IMAGE_SIZE, OG_PALETTES, renderOgImage } from "@/lib/og-image";

export const alt = "Polsar Studio — Approach: Prototype fast, ship carefully";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgImage({ eyebrow: "Our approach", headline: "Prototype fast,", highlight: "ship carefully", palette: OG_PALETTES.approach });
}
