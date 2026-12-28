import { craftImage, ogImage, OG_SIZE, OG_CONTENT_TYPE } from "../../../lib/og";
import { crafts, craftById, craftTone } from "../../../data/crafts";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Interaction component with source";
export const dynamicParams = false;

export function generateStaticParams() {
  return crafts.map((c) => ({ id: c.id }));
}

export default async function Image({ params }: { params: { id: string } }) {
  const c = craftById(params.id);
  return ogImage({
    eyebrow: c?.word ? `${c.word}, taken literally` : "Component",
    title: c?.name ?? "Crafts",
    subtitle: c?.caption ?? "",
    ground: craftTone(params.id),
    picture: c?.word
      ? { src: await craftImage(c.id), ratio: 640 / 457 }
      : undefined,
    tags: c?.word ? [] : ["React", "MIT", "No animation library"],
  });
}
