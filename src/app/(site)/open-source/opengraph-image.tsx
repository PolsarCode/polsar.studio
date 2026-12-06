import { OG_IMAGE_SIZE, OG_PALETTES, renderOgImage } from "@/lib/og-image";

export const alt = "Polsar Studio — Open source: Built in the open";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgImage({ eyebrow: "Open source", headline: "Built", highlight: "in the open", palette: OG_PALETTES.openSource });
}
