import { ArrowUpRight } from "lucide-react";
import type { Product } from "../../data/products";

/**
 * Published measurements, as bars.
 *
 * Every bar runs on the same 0 to 100 track, so 9% looks like 9% and the two
 * charts can be compared. The number is written on every row, which is why
 * there is no axis and nothing to hover.
 */
export default function Evidence({
  evidence: { summary, charts, source },
}: {
  evidence: NonNullable<Product["evidence"]>;
}) {
  return (
    <section className="mt-14">
      <h2 className="label mb-4">What the data shows</h2>
      <p className="max-w-prose text-[17px] leading-relaxed text-muted">
        {summary}
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {charts.map((c) => (
          <div
            key={c.title}
            className="rounded-lg border border-line bg-surface p-5 sm:p-6"
          >
            <h3 className="title text-[16px]">{c.title}</h3>
            <p className="mt-1 text-[13px] text-dim">{c.basis}</p>
            <dl className="mt-5 space-y-4">
              {c.bars.map((b) => (
                <div
                  key={b.label}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-2"
                >
                  <dt className="text-[14px] text-muted">{b.label}</dt>
                  <dd className="text-[15px] font-medium text-fg tnum">
                    {b.percent}%
                  </dd>
                  <span
                    aria-hidden
                    className="col-span-2 block h-2 rounded-r-[4px] bg-line"
                  >
                    <span
                      className="block h-full rounded-r-[4px] bg-accent"
                      style={{ width: `${b.percent}%` }}
                    />
                  </span>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      <a
        href={source.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group mt-4 inline-flex min-h-[32px] items-center gap-1 text-[14px] font-medium text-fg underline decoration-fg/30 underline-offset-4 transition-colors duration-fast ease-out hover:decoration-accent"
      >
        {source.label}
        <ArrowUpRight
          size={14}
          className="transition-transform duration-fast ease-out group-hover:-translate-y-px group-hover:translate-x-px"
        />
      </a>
    </section>
  );
}
