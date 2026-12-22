import { ogImage, productRow, OG_SIZE, OG_CONTENT_TYPE } from "../lib/og";
import { site } from "../data/site";
import { liveCount, shippedCount, spell } from "../data/products";

export const alt = `${site.name} · ${site.role}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return ogImage({
    byline: site.role,
    title: site.name.toLowerCase(),
    subtitle: site.tagline,
    eyebrow: `${spell(shippedCount)[0].toUpperCase()}${spell(shippedCount).slice(1)} products shipped, ${spell(liveCount)} live`,
    row: await productRow(),
  });
}
