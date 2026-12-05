import { OG_IMAGE_SIZE, renderOgImage } from "@/lib/og-image";

export const alt = "Polsar Studio — Team: The people behind the studio";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgImage({ eyebrow: "Our team", headline: "The people behind", highlight: "the studio" });
}
