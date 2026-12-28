import {
  craftImage,
  ogImage,
  OG_SIZE,
  OG_CONTENT_TYPE,
  ROW_TILE,
} from "../../lib/og";
import { crafts } from "../../data/crafts";

export const alt = "Crafts: interaction components with source";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/** The first three in the gallery, in the colours they have on the page. */
const tiles = [
  { id: "spinning-top", background: "#dfe8fd" },
  { id: "token-bucket", background: "#fdeabf" },
  { id: "ember", background: "#e9e2fb" },
];

export default async function Image() {
  const pictures = await Promise.all(tiles.map((t) => craftImage(t.id)));
  return ogImage({
    eyebrow: "Components with their source",
    title: "crafts",
    subtitle: `${crafts.length} interaction components. No animation library.`,
    row: tiles.map(({ id, background }, i) => (
      <div
        key={id}
        style={{
          ...ROW_TILE,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background,
          borderRadius: 16,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pictures[i]} width={280} height={200} alt="" />
      </div>
    )),
  });
}
