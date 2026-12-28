import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { crafts, craftTone } from "../../data/crafts";
import { cn } from "../../lib/cn";
import CraftStage from "./craft-stage";
import Section from "./section";

/**
 * Wall order. One tall tile and seven single ones fill a 3 by 3 grid. Each tile
 * has the colour it has on /crafts, and in this order no two neighbours share
 * one in one, two or three columns. The two drawings share a row, because they
 * are the tall ones.
 */
const wall = [
  "segmented-control",
  "shared-count",
  "undo-chip",
  "spinning-top",
  "ember",
  "animated-number",
  "hold-to-confirm",
  "squircle",
];
const TALL = "shared-count";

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
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((c, i) => (
          <li
            key={c.id}
            className={cn(
              "min-h-[200px] flex-col overflow-hidden rounded-lg sm:min-h-[240px]",
              craftTone(c.id),
              // A phone gets the first five; the rest are one tap away.
              i < 5 ? "flex" : "hidden sm:flex",
              c.id === TALL && "sm:row-span-2",
              // Two columns leave one cell over, so the last tile takes both.
              i === tiles.length - 1 && "sm:col-span-2 lg:col-span-1",
            )}
          >
            <CraftStage craft={c} className="flex-1 pb-2" />
            {/* The demo is interactive, so only the name is the link. */}
            <Link
              href={`/crafts/${c.id}`}
              className="group flex min-h-[44px] items-center justify-between gap-4 rounded-b-lg px-5 pb-4 pt-2 focus-visible:-outline-offset-2"
            >
              <span className="title text-[15px] text-fg underline decoration-transparent underline-offset-4 transition-colors duration-fast ease-out group-hover:decoration-fg">
                {c.name}
              </span>
              <ArrowRight
                size={16}
                aria-hidden
                className="shrink-0 text-muted transition-transform duration-fast ease-out group-hover:translate-x-0.5"
              />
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
