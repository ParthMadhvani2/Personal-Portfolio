import { ogImage, publicImage, OG_SIZE, OG_CONTENT_TYPE } from "../../lib/og";
import { shippedCount, spell } from "../../data/products";

export const alt = "Résumé · Parth Madhvani";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return ogImage({
    eyebrow: "One page, with a PDF",
    title: "résumé",
    subtitle: `Product engineer. ${spell(shippedCount)[0].toUpperCase()}${spell(shippedCount).slice(1)} products shipped across web and mobile.`,
    ground: "tone-plain",
    picture: {
      src: await publicImage("/media/resume.png"),
      ratio: 1190 / 1684,
      bleed: true,
    },
  });
}
