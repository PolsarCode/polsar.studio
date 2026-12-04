import { OG_IMAGE_SIZE, renderOgImage } from "@/lib/og-image";

export const alt = "Polsar Studio — We build AI products that actually ship";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgImage({ eyebrow: "AI product studio", headline: "We build AI products that", highlight: "actually ship" });
}
