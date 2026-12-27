import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { crafts, craftById } from "../../../data/crafts";
import { site, SITE_URL } from "../../../data/site";
import { craftPrompt } from "../../../lib/craft-prompt";
import { craftSource } from "../../../lib/craft-source";
import { CopyButton } from "../../../components/craft/copy-button";
import CodeBlock from "../../../components/site/code-block";
import CraftCompare from "../../../components/site/craft-compare";
import CraftStage from "../../../components/site/craft-stage";

// Sources are read at build time, so the code on the page is always the code
// that ships. It cannot drift from the component the way a pasted snippet does.
export const dynamic = "force-static";
export const dynamicParams = false;

type Params = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return crafts.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const c = craftById((await params).id);
  if (!c) return {};
  const title = `${c.name}: React component`;
  return {
    title,
    description: c.principle,
    alternates: { canonical: `/crafts/${c.id}` },
    openGraph: {
      title: `${title} · ${site.name}`,
      description: c.principle,
      url: `${SITE_URL}/crafts/${c.id}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: c.principle,
    },
  };
}

export default async function CraftPage({ params }: Params) {
  const c = craftById((await params).id);
  if (!c) notFound();

  const source = craftSource(c.file);
  const { files, packages } = source;
  const at = crafts.indexOf(c);
  const previous = crafts[(at - 1 + crafts.length) % crafts.length];
  const next = crafts[(at + 1) % crafts.length];

  return (
    <article className="mx-auto max-w-content px-4 sm:px-6">
      <nav aria-label="Breadcrumb" className="pt-10">
        <Link
          href="/crafts"
          className="group inline-flex min-h-[32px] items-center gap-1.5 text-[13px] text-dim transition-colors duration-fast ease-out hover:text-fg"
        >
          <ArrowLeft
            size={14}
            className="transition-transform duration-fast ease-out group-hover:-translate-x-0.5"
          />
          All crafts
        </Link>
      </nav>

      <header className="pt-6">
        {/* Not lowercased: this is the name you import. */}
        <h1 className="display text-[clamp(2.1rem,5.4vw,3.5rem)]">{c.name}</h1>
        <p className="prose-body mt-4">{c.principle}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
          <CopyButton
            value={craftPrompt(c, source)}
            label="Copy prompt for your agent"
            done="Copied, now paste it"
            className="h-11 border-fg bg-fg px-4 text-[14px] text-bg hover:bg-fg/90 hover:text-bg data-[copied]:border-fg data-[copied]:text-bg"
          />
          <p className="text-[14px] text-muted">
            The code, packages and styles in one message.
          </p>
        </div>
      </header>

      <CraftStage
        craft={c}
        className="mt-10 min-h-[340px] rounded-lg sm:min-h-[400px]"
      />

      {c.compare ? <CraftCompare id={c.id} text={c.compare} /> : null}

      {/* min-w-0 on both children: a grid item defaults to min-width:auto, so
          a long code line would widen the track and push the page sideways. */}
      <section className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)] lg:gap-12">
        <div className="min-w-0 self-start lg:sticky lg:top-24">
          <h2 className="title text-[20px]">What to copy</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {files.map((f) => (
              <li key={f.path}>
                <a
                  href={`#${anchor(f.path)}`}
                  className="mono flex min-h-[44px] items-center break-all py-2 text-[12px] text-muted underline decoration-transparent underline-offset-4 transition-colors duration-fast ease-out hover:text-fg hover:decoration-accent"
                >
                  {f.path}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[14px] leading-relaxed text-muted">
            Install{" "}
            <span className="mono text-[12px] text-fg">
              {packages.join(", ")}
            </span>
            . Colours are CSS variables, so point them at your own.
          </p>
          {c.setup ? (
            <p className="mt-3 text-[14px] leading-relaxed text-muted">
              {c.setup}
            </p>
          ) : null}
        </div>

        <div className="min-w-0 space-y-4">
          {files.map((f) => (
            <div key={f.path} id={anchor(f.path)} className="scroll-mt-24">
              <CodeBlock filename={f.path} code={f.code} />
            </div>
          ))}
        </div>
      </section>

      <nav
        aria-label="More crafts"
        className="mt-16 flex justify-between gap-6 border-t border-line pt-4 text-[14px] font-medium text-fg"
      >
        <Link
          href={`/crafts/${previous.id}`}
          className="group inline-flex min-h-[44px] items-center gap-1.5 underline decoration-transparent underline-offset-4 transition-colors duration-fast ease-out hover:decoration-accent"
        >
          <ArrowLeft
            size={15}
            className="transition-transform duration-fast ease-out group-hover:-translate-x-0.5"
          />
          {previous.name}
        </Link>
        <Link
          href={`/crafts/${next.id}`}
          className="group inline-flex min-h-[44px] items-center gap-1.5 text-right underline decoration-transparent underline-offset-4 transition-colors duration-fast ease-out hover:decoration-accent"
        >
          {next.name}
          <ArrowRight
            size={15}
            className="transition-transform duration-fast ease-out group-hover:translate-x-0.5"
          />
        </Link>
      </nav>
    </article>
  );
}

/** Not "file-…-tsx" by accident: a dot in an id needs escaping in CSS. */
const anchor = (file: string) => file.replace(/[^a-z0-9]+/gi, "-");
