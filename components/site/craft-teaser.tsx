import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { crafts } from "../../data/crafts";
import { cn } from "../../lib/cn";
import CraftDemo from "./craft-demos";
import Section from "./section";

/** Wall order. One tall tile and seven single ones fill a 3 by 3 grid. */
const wall = [
  "segmented-control",
  "spotlight-card",
  "hold-to-confirm",
  "tooltip",
  "animated-number",
  "squircle",
  "theme-toggle",
  "copy-button",
];
const TALL = "spotlight-card";

export default function CraftTeaser() {
  const tiles = wall
    .map((id) => crafts.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <Section
      id="craft"
      title="components, not screenshots"
      intro={
        <>
          Every tile here is the real component, running. Press them. No
          animation library, no headless-UI dependency.
        </>
      }
    >
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map(({ id, name }, i) => (
          <li
            key={id}
            className={cn(
              "min-h-[180px] flex-col rounded-lg border border-line bg-bg-subtle sm:min-h-[220px]",
              // A phone gets the first five; the rest are one tap away.
              i < 5 ? "flex" : "hidden sm:flex",
              id === TALL && "sm:row-span-2",
            )}
          >
            <div className="grid flex-1 place-items-center px-5 pb-2 pt-8">
              <CraftDemo id={id} />
            </div>
            <Link
              href={`/crafts#${id}`}
              className="flex min-h-[44px] items-center px-5 text-[13px] text-dim underline decoration-transparent underline-offset-4 transition-colors duration-fast ease-out hover:text-fg hover:decoration-accent"
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href="/crafts"
        className="group mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-fg underline decoration-line underline-offset-4 transition-colors duration-fast ease-out hover:decoration-accent"
      >
        All {crafts.length} components, with source
        <ArrowRight
          size={15}
          className="transition-transform duration-fast ease-out group-hover:translate-x-0.5"
        />
      </Link>
    </Section>
  );
}
