import {
  ogImage,
  publicImage,
  screenImage,
  OG_SIZE,
  OG_CONTENT_TYPE,
} from "../../../lib/og";
import { products, productBySlug } from "../../../data/products";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Build write-up";
export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: { slug: string } }) {
  const p = productBySlug(params.slug);
  const picture = p?.cover
    ? { src: await screenImage(p.cover) }
    : p?.shot
      ? {
          src: await publicImage(p.shot),
          ratio: 1600 / (p.shotHeight ?? 1000),
        }
      : undefined;
  return ogImage({
    eyebrow: p?.kind ?? "Work",
    title: p?.name.toLowerCase() ?? "work",
    subtitle: p?.summary,
    ground: p?.panel?.tone ?? "tone-plain",
    icon: p?.icon ? await publicImage(p.icon) : undefined,
    picture,
  });
}
