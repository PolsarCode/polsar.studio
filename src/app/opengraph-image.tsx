import { OG_IMAGE_SIZE, renderOgImage } from "@/lib/og-image";

export const alt = "Polsar Studio — When AI has to work, craft matters";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgImage({ eyebrow: "AI product studio", headline: "When AI has to work,", highlight: "craft matters" });
}
