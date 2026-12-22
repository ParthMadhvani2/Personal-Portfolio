import { ogImage, OG_SIZE, OG_CONTENT_TYPE } from "../../../lib/og";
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
    eyebrow: "Component",
    title: c?.name ?? "Crafts",
    subtitle: c?.caption ?? "",
    ground: craftTone(params.id),
    tags: ["React", "MIT", "No animation library"],
  });
}
