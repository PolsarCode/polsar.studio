import { OG_IMAGE_SIZE, OG_PALETTES, renderOgImage } from "@/lib/og-image";

export const alt = "Polsar Studio — Services: AI work, end to end";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgImage({ eyebrow: "Services", headline: "AI work,", highlight: "end to end", palette: OG_PALETTES.services });
}
