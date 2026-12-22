import {
  liveCount,
  organicClicks,
  shippedCount,
  spell,
} from "../../data/products";
import { site } from "../../data/site";
import { cn } from "../../lib/cn";

const heading = `${spell(shippedCount)} products, ${spell(liveCount)} still live`;

/** Each face set in itself, doing the job it has on this site. */
const faces = [
  {
    role: "Headings",
    name: "Instrument Sans",
    className: "display",
    tone: "tone-blue",
    detail:
      "600, section H2 550. −0.026em tracking, 1.04 leading. Up to 96px hero H1, 56px page H1, 40px H2.",
    sample: (
      <p className="display display-section text-[24px] lower">{heading}</p>
    ),
  },
  {
    role: "Body + UI",
    name: "Geist",
    className: "title",
    tone: "tone-plain",
    detail: "400 to 600. −0.003em tracking, 1.68 leading, 65ch measure.",
    sample: <p className="prose-body text-fg">{site.summary}</p>,
  },
  {
    role: "Code + labels",
    name: "Geist Mono",
    className: "mono font-medium",
    tone: "tone-violet",
    detail: "400 to 500. Labels are 11px, uppercase, +0.1em tracking.",
    sample: (
      <>
        <p className="mono text-[16px]">|x|ⁿ + |y|ⁿ = 1</p>
        <p className="label mt-3 leading-snug">{site.location}</p>
      </>
    ),
  },
  {
    role: "Figures + asides",
    name: "Literata",
    className: "figure",
    tone: "tone-amber",
    detail:
      "500 with lining tabular numerals for the signal row. 400 italic for the tagline and pull quotes.",
    sample: (
      <>
        <p className="figure text-[30px] leading-none">
          {organicClicks.toLocaleString("en-US")}
        </p>
        <p className="editorial mt-3 text-[20px] leading-tight">
          {site.tagline}
        </p>
      </>
    ),
  },
];

export default function TypeSpecimens() {
  return (
    <>
      <ul className="grid gap-4 md:grid-cols-2">
        {faces.map((f) => (
          <li
            key={f.name}
            className={cn(
              "flex flex-col rounded-lg p-5 text-fg sm:p-7",
              f.tone,
            )}
          >
            <p className="label">{f.role}</p>
            <h3
              className={cn(
                "mt-5 text-[clamp(2.1rem,10vw,3.25rem)] leading-[1.04]",
                f.className,
              )}
            >
              {f.name}
            </h3>
            <div className="mb-7 mt-5">{f.sample}</div>
            <p className="mt-auto text-[13px] leading-relaxed text-muted">
              {f.detail}
            </p>
          </li>
        ))}
      </ul>

      {/* The same words at the same size, so the tracking is the only change. */}
      <div className="mt-4 grid gap-6 rounded-lg border border-line bg-surface p-5 sm:p-7 md:grid-cols-2">
        {[
          { tracking: "0", label: "no tracking" },
          { tracking: "-0.026em", label: "−0.026em, used here" },
        ].map((t) => (
          <div key={t.label}>
            <p
              className="display text-[clamp(1.6rem,7vw,2.5rem)] lower"
              style={{ letterSpacing: t.tracking }}
            >
              {heading}
            </p>
            <p className="mono mt-3 text-[12px] text-dim">{t.label}</p>
          </div>
        ))}
      </div>
    </>
  );
}
