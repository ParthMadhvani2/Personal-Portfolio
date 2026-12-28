import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { crafts, craftTone, type CraftMeta } from "../../data/crafts";
import { site, SITE_URL } from "../../data/site";
import CraftStage from "../../components/site/craft-stage";
import { StatusPill } from "../../components/craft/status-pill";
import { cn } from "../../lib/cn";

export const dynamic = "force-static";

const title = "Crafts: interaction components";
const description = `${crafts.length} interaction components with their source: a draggable sheet with momentum projection, a blur-masked copy button, a clip-path segmented control. No animation library.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/crafts" },
  openGraph: {
    title: `${title} · ${site.name}`,
    description,
    url: `${SITE_URL}/crafts`,
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
};

/** Words we took from real things, and the parts that came out of products. */
const literal = crafts.filter((c) => c.word);
const everyday = crafts.filter((c) => !c.word);

export default function CraftsPage() {
  return (
    <div className="mx-auto max-w-content px-4 sm:px-6">
      <header className="pt-12 sm:pt-20">
        <StatusPill tone="accent">{crafts.length} components · MIT</StatusPill>
        <h1 className="display mt-6 text-[clamp(2.1rem,5.4vw,3.5rem)] lower">
          crafts
        </h1>
        <p className="prose-body mt-5">
          They all run here, so press them. No animation library behind any of
          it. Open one for the reasoning, the code, and every file you need to
          copy.
        </p>
      </header>

      <Group
        title="words, taken literally"
        intro="A spinner, a bucket, a crumb: interfaces borrow their words from real things and then draw them as grey shapes. These five put the thing back, and each one tells you something the grey shape leaves out."
        className="sm:grid-cols-2"
        crafts={literal}
      />
      <Group
        title="everyday parts"
        intro="Each of these came out of a real product."
        className="sm:grid-cols-2 lg:grid-cols-3"
        crafts={everyday}
      />
    </div>
  );
}

function Group({
  title,
  intro,
  className,
  crafts,
}: {
  title: string;
  intro: string;
  className: string;
  crafts: CraftMeta[];
}) {
  return (
    <section className="pt-14 sm:pt-20">
      <h2 className="display display-section text-[clamp(1.625rem,3.4vw,2.5rem)] lower">
        {title}
      </h2>
      <p className="prose-body mt-3">{intro}</p>
      <ul className={cn("mt-8 grid gap-4", className)}>
        {crafts.map((c) => (
          <Tile key={c.id} craft={c} />
        ))}
      </ul>
    </section>
  );
}

function Tile({ craft: c }: { craft: CraftMeta }) {
  return (
    <li
      id={c.id}
      className={cn(
        "flex min-h-[300px] scroll-mt-20 flex-col overflow-hidden rounded-lg",
        craftTone(c.id),
        c.wide && "col-span-full",
      )}
    >
      {c.word ? (
        <p className="title px-5 pt-5 text-[20px] text-fg">{c.word}</p>
      ) : null}
      <CraftStage craft={c} className="flex-1" />
      {/* The demo is interactive, so only the caption is the link. */}
      <Link
        href={`/crafts/${c.id}`}
        className="group flex items-end justify-between gap-4 rounded-b-lg px-5 pb-5 pt-3 focus-visible:-outline-offset-2"
      >
        <span>
          <span className="title block text-[16px] text-fg underline decoration-transparent underline-offset-4 transition-colors duration-fast ease-out group-hover:decoration-fg">
            {c.name}
          </span>
          <span className="mt-1 block text-[14px] leading-snug text-muted">
            {c.caption}
          </span>
        </span>
        <ArrowRight
          size={16}
          aria-hidden
          className="mb-0.5 shrink-0 text-muted transition-transform duration-fast ease-out group-hover:translate-x-0.5"
        />
      </Link>
    </li>
  );
}
