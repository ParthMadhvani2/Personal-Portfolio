import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  products,
  experiments,
  shippedCount,
  liveCount,
  spell,
  type Product,
} from "../../data/products";
import { StatusPill } from "../craft/status-pill";
import { cn } from "../../lib/cn";
import Section from "./section";

type LeadProduct = Product & { panel: NonNullable<Product["panel"]> };

const lead = products.filter((p): p is LeadProduct => Boolean(p.panel));
const rest = products.filter((p) => !p.panel);

export function ProductLinks({ product: p }: { product: Product }) {
  return (
    <div className="mt-auto flex items-center gap-5 pt-3">
      <Link
        href={`/work/${p.slug}`}
        aria-label={`Read the ${p.name} build`}
        className="inline-flex min-h-[32px] items-center text-[13px] font-medium text-fg underline decoration-fg/30 underline-offset-4 transition-colors duration-fast ease-out hover:decoration-accent"
      >
        Read the build
      </Link>
      {p.status === "live" ? (
        <a
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit ${p.name}`}
          className="group inline-flex min-h-[32px] items-center gap-1 text-[13px] text-dim transition-colors duration-fast ease-out hover:text-fg"
        >
          Visit
          <ArrowUpRight
            size={13}
            className="transition-transform duration-fast ease-out group-hover:-translate-y-px group-hover:translate-x-px"
          />
        </a>
      ) : null}
    </div>
  );
}

export function Experiments({ className }: { className?: string }) {
  return (
    <div className={className}>
      <p className="label mb-4">Earlier experiments</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {experiments.map((e) => (
          <li key={e.name}>
            <a
              href={e.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start justify-between gap-4 rounded-lg border border-line bg-surface p-4 transition-[background-color,border-color] duration-slow ease-out hover:border-line-strong hover:bg-surface-hover"
            >
              <span>
                <span className="title block text-[15px] lower">{e.name}</span>
                <span className="mt-1 block text-[13px] leading-relaxed text-dim">
                  {e.summary}
                </span>
              </span>
              <ArrowUpRight
                size={15}
                className="mt-0.5 shrink-0 text-dim transition-transform duration-fast ease-out group-hover:-translate-y-px group-hover:translate-x-px"
              />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Products() {
  return (
    <Section
      id="work"
      title={`${spell(shippedCount)} products, ${spell(liveCount)} still live`}
      intro={
        <>
          Products I work on, most of them at Lead Catalyst. Each one goes to a
          write-up of what was actually hard.
        </>
      }
    >
      {/* One band per product, each in its own colour. */}
      <ul className="grid gap-4">
        {lead.map(({ panel, ...p }) => (
          <li
            key={p.slug}
            className={cn(
              "grid items-center gap-6 rounded-xl p-5 md:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] md:gap-8 md:p-8",
              panel.tone,
            )}
          >
            <div>
              <h3 className="title text-[24px] lower md:text-[32px]">
                <Link
                  href={`/work/${p.slug}`}
                  className="underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-fast ease-out hover:decoration-accent"
                >
                  {p.name}
                </Link>
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted md:mt-3 md:text-[16px]">
                {p.summary}
              </p>
              <ProductLinks product={p} />
            </div>
            <Link
              href={`/work/${p.slug}`}
              aria-hidden
              tabIndex={-1}
              className="block rounded-md active:scale-[0.99] motion-safe:transition-transform motion-safe:duration-fast motion-safe:ease-out"
            >
              <span className="relative block aspect-[16/10] overflow-hidden rounded-md">
                <Image
                  src={panel.src}
                  alt={panel.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 630px"
                  className="object-cover"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <ul className="mt-12 grid gap-x-10 border-t border-line sm:grid-cols-2">
        {rest.map((p) => (
          <li key={p.slug} className="flex flex-col py-6">
            <div className="flex min-h-[28px] items-center gap-3">
              <h3 className="title text-[16px] lower">{p.name}</h3>
              {p.status !== "live" ? <StatusPill>{p.status}</StatusPill> : null}
            </div>
            <p className="mt-1.5 text-[14px] leading-relaxed text-muted">
              {p.summary}
            </p>
            <ProductLinks product={p} />
          </li>
        ))}
      </ul>

      <Experiments className="mt-10" />
    </Section>
  );
}
