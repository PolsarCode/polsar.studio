import { OG_IMAGE_SIZE, OG_PALETTES, renderOgImage } from "@/lib/og-image";

export const alt = "Contact Polsar Studio — Let's talk about your project";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgImage({ eyebrow: "Contact", headline: "Let's talk about", highlight: "your project", palette: OG_PALETTES.contact });
}
