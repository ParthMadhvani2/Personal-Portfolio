import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { products, productBySlug, stepId } from "../../../data/products";
import { notes, noteHref } from "../../../data/notes";
import { site, SITE_URL } from "../../../data/site";
import { BrowserFrame } from "../../../components/craft/browser-frame";
import { StatusPill } from "../../../components/craft/status-pill";
import { AnimatedNumber } from "../../../components/craft/animated-number";
import Evidence from "../../../components/site/evidence";
import OtherWork from "../../../components/site/other-work";
import { cn } from "../../../lib/cn";

// Next 15 passes route params as a promise.
type Params = { params: Promise<{ slug: string }> };

// Every case study is a static page at build time, so each product gets its
// own URL targeting its own long tail.
export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = productBySlug((await params).slug);
  if (!p) return {};
  const title = `${p.name} · ${p.kind}`;
  const description = p.seo ?? p.summary;
  return {
    title,
    description,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: {
      title: `${title} · ${site.name}`,
      description,
      url: `${SITE_URL}/work/${p.slug}`,
      type: "article",
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function CaseStudy({ params }: Params) {
  const p = productBySlug((await params).slug);
  if (!p) notFound();

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Work",
        item: `${SITE_URL}/work`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: p.name,
        item: `${SITE_URL}/work/${p.slug}`,
      },
    ],
  };

  const learned = notes.filter((n) => n.from === p.slug);

  return (
    <article className="mx-auto max-w-content px-4 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />

      <nav aria-label="Breadcrumb" className="pt-10">
        <Link
          href="/work"
          className="group inline-flex items-center gap-1.5 text-[13px] text-dim transition-colors duration-fast ease-out hover:text-fg"
        >
          <ArrowLeft
            size={14}
            className="transition-transform duration-fast ease-out group-hover:-translate-x-0.5"
          />
          All work
        </Link>
      </nav>

      <header className="max-w-prose pt-8">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill
            tone={
              p.status === "live"
                ? "live"
                : p.status === "sunset"
                  ? "neutral"
                  : "accent"
            }
          >
            {p.status}
          </StatusPill>
          <span className="mono text-[11px] uppercase tracking-[0.08em] text-dim">
            {p.kind}
          </span>
        </div>

        <h1 className="display mt-5 text-[clamp(2.1rem,5.4vw,3.5rem)] lower">
          {p.name}
        </h1>
        <p className="mt-4 text-[19px] leading-snug text-muted">{p.summary}</p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {p.trial && (
            <a
              href={p.trial.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-10 items-center gap-2 rounded-md bg-fg px-4 text-[14px] font-semibold text-bg shadow-sm transition-[transform,opacity] duration-fast ease-out hover:opacity-90 active:scale-[0.97]"
            >
              Start free trial
              <ArrowUpRight
                size={15}
                className="transition-transform duration-fast ease-out group-hover:-translate-y-px group-hover:translate-x-px"
              />
            </a>
          )}
          {p.status === "live" && (
            <a
              href={p.visit ?? p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-10 items-center gap-2 rounded-md border border-line bg-surface px-4 text-[14px] font-medium text-fg transition-[transform,background-color] duration-fast ease-out hover:bg-surface-hover active:scale-[0.97]"
            >
              {new URL(p.url).hostname.replace("www.", "")}
              <ArrowUpRight
                size={15}
                className="transition-transform duration-fast ease-out group-hover:-translate-y-px group-hover:translate-x-px"
              />
            </a>
          )}
          {p.appStore && (
            <a
              href={p.appStore}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-10 items-center gap-2 rounded-md border border-line bg-surface px-4 text-[14px] font-medium text-fg transition-[transform,background-color] duration-fast ease-out hover:bg-surface-hover active:scale-[0.97]"
            >
              App Store
              <ArrowUpRight
                size={15}
                className="transition-transform duration-fast ease-out group-hover:-translate-y-px group-hover:translate-x-px"
              />
            </a>
          )}
          {p.playStore && (
            <a
              href={p.playStore}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-10 items-center gap-2 rounded-md border border-line bg-surface px-4 text-[14px] font-medium text-fg transition-[transform,background-color] duration-fast ease-out hover:bg-surface-hover active:scale-[0.97]"
            >
              Google Play
              <ArrowUpRight
                size={15}
                className="transition-transform duration-fast ease-out group-hover:-translate-y-px group-hover:translate-x-px"
              />
            </a>
          )}
          {/* Its own line: under the buttons on a phone, under the whole row
              where the launch link fits beside them. */}
          {p.trial && (
            <p className="w-full text-[13px] text-dim sm:order-last">
              {p.trial.note}
            </p>
          )}
          {p.launch && (
            <a
              href={`https://www.producthunt.com/products/${p.launch.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-10 items-center gap-1.5 px-1 text-[13px] text-dim transition-colors duration-fast ease-out hover:text-fg"
            >
              Launched on Product Hunt, {p.launch.date}
              <ArrowUpRight
                size={13}
                className="transition-transform duration-fast ease-out group-hover:-translate-y-px group-hover:translate-x-px"
              />
            </a>
          )}
        </div>
      </header>

      {p.shot ? (
        <BrowserFrame
          className="mt-12"
          src={p.shot}
          height={p.shotHeight}
          alt={`${p.name} home page`}
          url={new URL(p.url).hostname.replace("www.", "")}
          priority
        />
      ) : null}

      {/* Column count follows the data. A fixed 3-up leaves an empty cell that
          reads as a missing value rather than a design choice. */}
      {p.figures?.length ? (
        <dl
          className="mt-12 grid gap-px overflow-hidden rounded-lg border border-line bg-line"
          style={{
            gridTemplateColumns: `repeat(${p.figures.length}, minmax(0, 1fr))`,
          }}
        >
          {p.figures.map((f) => (
            <div key={f.label} className="bg-surface px-4 py-5">
              <dd className="title text-[26px] text-fg">
                <AnimatedNumber
                  value={f.value}
                  prefix={f.prefix}
                  suffix={f.suffix}
                />
              </dd>
              <dt className="mt-1 text-[13px] text-dim">{f.label}</dt>
            </div>
          ))}
        </dl>
      ) : null}

      <section className="mt-14 max-w-prose">
        <h2 className="label mb-4">The problem</h2>
        <p className="text-[17px] leading-relaxed text-muted">{p.problem}</p>
      </section>

      {p.evidence ? <Evidence evidence={p.evidence} /> : null}

      {p.owned.length > 0 && (
        <section className="mt-12">
          <h2 className="label mb-4">What I owned</h2>
          <ul className="flex flex-wrap gap-2">
            {p.owned.map((o) => (
              <li
                key={o}
                className="rounded-md border border-line bg-surface px-3 py-1.5 text-[13px] text-muted"
              >
                {o}
              </li>
            ))}
          </ul>
        </section>
      )}

      {p.build.length > 0 && (
        <section className="mt-14">
          <h2 className="label mb-6">How it works</h2>
          <ol className="divide-y divide-line border-y border-line">
            {p.build.map((b, i) => {
              // Pictures alternate sides, counting only the steps that have one.
              const flip =
                p.build.slice(0, i).filter((s) => s.screen).length % 2 === 1;
              return (
                <li
                  key={b.title}
                  id={stepId(b.title)}
                  className={cn(
                    "grid scroll-mt-14 gap-6 py-6",
                    b.screen &&
                      "md:grid-cols-2 md:items-center md:gap-12 md:py-10",
                  )}
                >
                  <div className="grid gap-2 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-8">
                    <span className="mono pt-1 text-[11px] text-dim tnum">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="title text-[17px]">{b.title}</h3>
                      <p className="prose-body mt-2 text-[15px]">{b.detail}</p>
                    </div>
                  </div>
                  {b.screen ? (
                    <Image
                      src={b.screen.src}
                      alt={b.screen.alt}
                      width={1600}
                      height={1000}
                      sizes="(max-width: 768px) 100vw, 520px"
                      className={cn(
                        "h-auto w-full rounded-lg",
                        flip && "md:order-first",
                      )}
                    />
                  ) : null}
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {p.epilogue ? (
        <section className="mt-14 max-w-prose">
          <h2 className="label mb-4">What happened next</h2>
          <p className="border-l-2 border-line-strong pl-4 text-[16px] leading-relaxed text-muted">
            {p.epilogue}
          </p>
        </section>
      ) : null}

      {p.stack.length > 0 && (
        <section className="mt-12">
          <h2 className="label mb-4">Stack</h2>
          <ul className="flex flex-wrap gap-1.5">
            {p.stack.map((s) => (
              <li
                key={s}
                className="rounded-sm border border-line bg-bg-subtle px-2.5 py-1.5 font-mono text-[12px] text-dim"
              >
                {s}
              </li>
            ))}
          </ul>
        </section>
      )}

      {learned.length > 0 && (
        <section className="mt-14 max-w-prose">
          <h2 className="label mb-4">Notes from building it</h2>
          <ol className="divide-y divide-line border-y border-line">
            {learned.map((n) => (
              <li key={n.n}>
                <Link
                  href={noteHref(n)}
                  className="group grid grid-cols-[auto_minmax(0,1fr)] gap-5 py-4"
                >
                  <span className="mono pt-0.5 text-[12px] text-dim tnum">
                    {String(n.n).padStart(2, "0")}
                  </span>
                  <span className="text-[15px] font-medium text-fg underline decoration-transparent underline-offset-4 transition-colors duration-fast ease-out group-hover:decoration-accent">
                    {n.title}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      <OtherWork current={p.slug} />
    </article>
  );
}
