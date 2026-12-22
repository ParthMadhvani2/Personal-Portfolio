import {
  ogImage,
  screenImage,
  RowScreen,
  OG_SIZE,
  OG_CONTENT_TYPE,
} from "../../lib/og";
import { notes } from "../../data/notes";

export const alt = "Notes: things shipping taught me";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

const screens = [
  "/screens/embers-score.webp",
  "/screens/hood-cleaning-report-share.webp",
  "/screens/snapcount-join.webp",
];

export default async function Image() {
  const srcs = await Promise.all(screens.map(screenImage));
  return ogImage({
    eyebrow: `${notes.length} notes`,
    title: "notes",
    subtitle:
      "Things that cost something to learn, mostly by getting them wrong first.",
    row: srcs.map((src, i) => <RowScreen key={screens[i]} src={src} />),
  });
}
