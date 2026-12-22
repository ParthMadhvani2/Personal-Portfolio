import { ogImage, productRow, OG_SIZE, OG_CONTENT_TYPE } from "../../lib/og";
import { liveCount, shippedCount, spell } from "../../data/products";

export const alt = "Work: products in production";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return ogImage({
    eyebrow: "Work",
    title: `${spell(shippedCount)} products, ${spell(liveCount)} still live`,
    subtitle: "What was hard, what I owned, and the decisions behind each one.",
    row: await productRow(),
  });
}
