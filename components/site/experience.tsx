import { ArrowUpRight, Plus } from "lucide-react";
import { roles } from "../../data/experience";
import Section from "./section";

export default function Experience() {
  return (
    <Section
      id="experience"
      title="where i've shipped"
      intro="Product studios, an early-stage startup and contract work. The through-line is scope: I keep ending up on the parts nobody else wants to own."
    >
      <div className="border-t border-line">
        {roles.map((r, i) => (
          // Native disclosure: works without JS, and find-in-page opens it.
          <details
            key={r.org}
            open={i === 0}
            className="group border-b border-line"
          >
            <summary className="flex cursor-pointer list-none items-center gap-4 py-5 [&::-webkit-details-marker]:hidden">
              <span className="grid min-w-0 flex-1 gap-x-6 gap-y-1 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-baseline">
                <span className="text-[13px] text-dim tnum">
                  {r.start} to {r.end}
                </span>
                <span className="flex flex-wrap items-baseline gap-x-2.5">
                  <span className="title text-[17px] text-fg">{r.org}</span>
                  <span className="text-[14px] text-muted">{r.title}</span>
                </span>
              </span>
              <Plus
                size={17}
                aria-hidden
                className="shrink-0 text-dim transition-transform duration-[180ms] ease-out group-open:rotate-45"
              />
            </summary>

            <div className="pb-7 sm:pl-[204px] sm:pr-10">
              <ul className="max-w-[68ch] list-disc space-y-2 pl-4 marker:text-line-strong">
                {r.points.map((d) => (
                  <li
                    key={d}
                    className="pl-1 text-[14px] leading-relaxed text-muted"
                  >
                    {d}
                  </li>
                ))}
              </ul>
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-[32px] items-center gap-1 text-[13px] text-dim transition-colors duration-fast ease-out hover:text-fg"
              >
                Visit {r.org}
                <ArrowUpRight size={13} />
              </a>
            </div>
          </details>
        ))}
      </div>
    </Section>
  );
}
