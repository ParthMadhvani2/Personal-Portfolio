import type { Metadata } from "next";
import Link from "next/link";
import {
  design,
  engineering,
  toolCount,
  type StackGroup,
} from "../../data/stack";
import { crafts } from "../../data/crafts";
import { spell } from "../../data/products";
import { site, SITE_URL } from "../../data/site";
import { SpotlightCard } from "../../components/craft/spotlight-card";
import { StatusPill } from "../../components/craft/status-pill";
import { cn } from "../../lib/cn";

const title = "Stack: what's actually in production";
const description =
  "React 19, TanStack Start, Django 5 + DRF, Celery, OpenAI, Expo 58, Cloudflare Workers, Dodo Payments. Grouped by depth, not breadth. Anything only tinkered with is left off.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tech-i-know" },
  openGraph: {
    title: `${title} · ${site.name}`,
    description,
    url: `${SITE_URL}/tech-i-know`,
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
};

/**
 * Frontend has the most tools, so on three columns it stands two rows tall, and
 * the everyday tools run the full width. That fills every cell of the grid.
 */
const span: Record<string, string> = {
  "Frontend Engineering": "lg:row-span-2",
};

function Grid({
  groups,
  offset = 0,
  wideLast = false,
}: {
  groups: StackGroup[];
  offset?: number;
  wideLast?: boolean;
}) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map((g, i) => (
        <SpotlightCard
          as="li"
          key={g.category}
          className={cn(
            "p-5",
            span[g.category],
            wideLast && i === groups.length - 1 && "sm:col-span-full",
          )}
        >
          <p className="label mb-4">
            {String(offset + i + 1).padStart(2, "0")}
          </p>
          <h3 className="title mb-4 text-[16px]">{g.category}</h3>

          {g.tools ? (
            <ul className="flex flex-wrap gap-1.5">
              {g.tools.map(({ name, Icon }) => (
                <li
                  key={name}
                  className="inline-flex h-8 items-center gap-2 rounded-md border border-line bg-bg-subtle px-2.5 text-[13px] text-fg"
                >
                  {Icon ? <Icon size={15} aria-hidden /> : null}
                  {name}
                </li>
              ))}
            </ul>
          ) : null}

          {g.notes ? (
            <ul className={cn("space-y-2", g.tools && "mt-4")}>
              {g.notes.map((n) => (
                <li
                  key={n}
                  className="relative pl-4 text-[13px] leading-relaxed text-muted"
                >
                  <span
                    aria-hidden
                    className="absolute left-0 top-[0.6em] h-1 w-1 rounded-full bg-line-strong"
                  />
                  {n}
                </li>
              ))}
            </ul>
          ) : null}
        </SpotlightCard>
      ))}
    </ul>
  );
}

export default function StackPage() {
  return (
    <div className="mx-auto max-w-content px-4 pb-4 pt-12 sm:px-6 sm:pt-20">
      <StatusPill tone="accent">{toolCount} tools · all shipped</StatusPill>

      <h1 className="display mt-6 text-[clamp(2.1rem,5.4vw,3.5rem)] lower">
        the stack i ship with
      </h1>

      <p className="prose-body mt-5">
        Grouped by depth rather than breadth. Everything here is running in
        production in one of{" "}
        <Link
          href="/work"
          className="text-fg underline decoration-line underline-offset-4 transition-colors duration-fast ease-out hover:decoration-accent"
        >
          the products
        </Link>
        . Tech I&apos;ve only read about or tried in a weekend project is left
        off, because a stack list that includes everything tells you nothing.
      </p>

      <section className="mt-14">
        <h2 className="label mb-6">Engineering</h2>
        <Grid groups={engineering} wideLast />
      </section>

      <section className="mt-16">
        <div className="mb-6 max-w-prose">
          <h2 className="label mb-3">Design</h2>
          <p className="text-[15px] leading-relaxed text-muted">
            People call me a full-stack engineer. I read myself as a product
            engineer: comfortable across the stack, but at my most useful where
            design, frontend and product decisions land on the same desk.
          </p>
        </div>
        <Grid groups={design} offset={engineering.length} />
      </section>

      <p className="prose-body mt-14 border-t border-line pt-8">
        The clearest evidence of the design half is{" "}
        <Link
          href="/crafts"
          className="text-fg underline decoration-line underline-offset-4 transition-colors duration-fast ease-out hover:decoration-accent"
        >
          the component library
        </Link>
        , {spell(crafts.length)} interaction components with their source and
        the reasoning behind each timing decision.
      </p>
    </div>
  );
}
