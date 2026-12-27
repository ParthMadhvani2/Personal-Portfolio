"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "../../lib/cn";

/**
 * A field is missing while it is being looked up, and null once the search has
 * come back empty. They are different answers, so they never look the same.
 */
export type Lead = {
  id: string;
  name: string;
  role?: string | null;
  email?: string | null;
  /** How good a match, from 0 to 100. */
  fit?: number | null;
};

type Props = {
  leads: Lead[];
  /** Names the table for screen readers. */
  label?: string;
  className?: string;
};

/** The order you asked for, and the scores it was based on. */
type Sorted = { ids: string[]; scored: Set<string> };

/**
 * A table that fills in while you read it, and never moves on its own.
 *
 * Two things usually make these jump. Rows grow when their text arrives, so
 * here every row and column has its size from the start. And a live sort moves
 * the row you were about to click, so here the order is a snapshot: new scores
 * wait, the footer says how many, and the list moves when you press the button.
 */
export function LeadTable({ leads, label = "Leads", className }: Props) {
  const [sorted, setSorted] = useState<Sorted | null>(null);
  const body = useRef<HTMLTableSectionElement>(null);
  /** Where each row was on screen when the order changed. */
  const before = useRef<Map<string, number> | null>(null);

  const best = bestFirst(leads);
  const place = new Map(sorted?.ids.map((id, i) => [id, i]));
  const rows = sorted
    ? [...leads].sort(
        (a, b) =>
          (place.get(a.id) ?? leads.length) - (place.get(b.id) ?? leads.length),
      )
    : leads;

  const late = sorted
    ? leads.filter((l) => scored(l) && !sorted.scored.has(l.id)).length
    : 0;
  const stale = late > 0 && rows.some((l, i) => l.id !== best[i].id);

  const ready = leads.filter(isReady).length;
  const noEmail = leads.filter((l) => l.email === null).length;
  const done = ready === leads.length;
  const summary = !leads.length
    ? "Nothing here yet"
    : done
      ? `All ${leads.length} ready${noEmail ? `, ${noEmail} with no email` : ""}`
      : `${ready} of ${leads.length} ready`;

  const waiting = `${late} new ${late === 1 ? "score" : "scores"} since you sorted`;

  // Said when the table is finished or you sort it, not once a row.
  const spoken = [
    done && summary,
    done && stale && waiting,
    sorted && !(done && stale) && "Sorted, best fit first",
  ]
    .filter(Boolean)
    .join(". ");

  function reorder(next: Sorted | null) {
    before.current = new Map(
      Array.from(body.current?.rows ?? [], (row) => [
        row.dataset.id ?? "",
        row.getBoundingClientRect().top,
      ]),
    );
    setSorted(next);
  }

  // Each row starts from where it was on screen, so pressing the button again
  // halfway turns it round from there.
  useLayoutEffect(() => {
    const from = before.current;
    before.current = null;
    if (!from || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const all = Array.from(body.current?.rows ?? []);
    for (const row of all) row.getAnimations().forEach((a) => a.cancel());
    // Read every place first, then write. Taking turns is slow on a long list.
    const tops = all.map((row) => row.getBoundingClientRect().top);
    const seen = (y: number) => y > -100 && y < innerHeight;
    all.forEach((row, i) => {
      const was = from.get(row.dataset.id ?? "") ?? tops[i];
      if (was === tops[i] || !(seen(was) || seen(tops[i]))) return;
      row.animate(
        [
          { transform: `translateY(${was - tops[i]}px)` },
          { transform: "none" },
        ],
        { duration: 360, easing: "cubic-bezier(0.32, 0.72, 0, 1)" },
      );
    });
  }, [sorted]);

  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-lg border border-line bg-surface shadow-sm",
        className,
      )}
    >
      {/* Fixed, or a long address would widen its column as it lands. */}
      <table aria-busy={!done} className="w-full table-fixed text-left">
        <caption className="sr-only">{label}</caption>
        <thead className="border-b border-line text-[12px] text-muted">
          <tr className="h-9">
            <th scope="col" className="px-4 font-medium">
              Lead
            </th>
            <th
              scope="col"
              className="hidden w-[42%] pr-4 font-medium sm:table-cell"
            >
              Email
            </th>
            <th
              scope="col"
              aria-sort={sorted && !stale ? "descending" : undefined}
              className="w-[92px] pr-4 font-medium"
            >
              Fit
            </th>
          </tr>
        </thead>
        <tbody ref={body}>
          {rows.map((lead) => (
            <tr
              key={lead.id}
              data-id={lead.id}
              className="h-[80px] border-b border-line bg-surface sm:h-[56px]"
            >
              <th scope="row" className="px-4 font-normal">
                <span
                  title={lead.name}
                  className="block truncate text-[14px] font-medium leading-5 text-fg"
                >
                  {lead.name}
                </span>
                <Cell
                  value={lead.role}
                  empty="No role found"
                  className="text-[12px] leading-[18px] text-muted"
                />
                <Cell
                  value={lead.email}
                  empty="No email found"
                  className="text-[12px] leading-[18px] sm:hidden"
                />
              </th>
              <td className="hidden pr-4 sm:table-cell">
                <Cell
                  value={lead.email}
                  empty="No email found"
                  className="text-[13px] leading-5"
                />
              </td>
              <td className="pr-4">
                <Fit value={lead.fit} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex h-[52px] items-center justify-between gap-3 pl-4 pr-1">
        <p className="min-w-0 truncate text-[13px] tabular-nums text-muted">
          {stale ? waiting : summary}
        </p>
        <span role="status" className="sr-only">
          {spoken}
        </span>
        {leads.length > 1 ? (
          <button
            type="button"
            onClick={() =>
              reorder(
                sorted && !stale
                  ? null
                  : {
                      ids: best.map((l) => l.id),
                      scored: new Set(leads.filter(scored).map((l) => l.id)),
                    },
              )
            }
            className={cn(
              "h-11 shrink-0 touch-manipulation select-none rounded-md px-3 text-[13px] font-medium",
              "transition-[transform,background-color,color] duration-fast ease-out hover:bg-surface-hover active:scale-[0.97]",
              stale ? "text-accent" : "text-fg",
            )}
          >
            {stale
              ? "Sort again"
              : sorted
                ? "Original order"
                : "Best fit first"}
          </button>
        ) : null}
      </div>
    </div>
  );
}

const scored = (l: Lead) => typeof l.fit === "number";

const isReady = (l: Lead) =>
  l.role !== undefined && l.email !== undefined && l.fit !== undefined;

/** Rows with no score keep their order, at the end. */
const bestFirst = (leads: Lead[]) =>
  [...leads].sort((a, b) => (b.fit ?? -1) - (a.fit ?? -1));

/**
 * The placeholder and the value share one spot and stay mounted, so this is a
 * transition. A keyframe would play again whenever sorting moves the row.
 */
function Cell({
  value,
  empty,
  className,
}: {
  value?: string | null;
  empty: string;
  className?: string;
}) {
  const waiting = value === undefined;
  return (
    <span className={cn("grid items-center text-fg", className)}>
      <Placeholder show={waiting} className="w-3/5" />
      <span
        title={value ?? undefined}
        className={cn(
          ARRIVE,
          "truncate [grid-area:1/1]",
          waiting && "opacity-0 blur-[2px]",
          !value && "text-muted",
        )}
      >
        {waiting ? <span className="sr-only">Looking</span> : value || empty}
        {"\u200b"}
      </span>
    </span>
  );
}

function Fit({ value }: { value?: number | null }) {
  const waiting = value === undefined;
  return (
    <span className="grid items-center text-[13px] leading-5 text-fg">
      <Placeholder show={waiting} className="w-full" />
      <span
        className={cn(
          ARRIVE,
          "flex items-center gap-2 tabular-nums [grid-area:1/1]",
          waiting && "opacity-0 blur-[2px]",
        )}
      >
        {waiting ? <span className="sr-only">Looking</span> : null}
        {value === null ? <span className="text-muted">No score</span> : null}
        {typeof value === "number" ? (
          <>
            <span className="min-w-[3ch]">{value}</span>
            <span
              aria-hidden
              className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-fg/10"
            >
              <span
                className="block h-full rounded-full bg-accent"
                style={{ width: `${value}%` }}
              />
            </span>
          </>
        ) : null}
      </span>
    </span>
  );
}

const ARRIVE =
  "transition-[opacity,filter] duration-slow ease-out motion-reduce:transition-none";

function Placeholder({
  show,
  className,
}: {
  show: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "h-2 rounded-full bg-fg/10 transition-opacity duration-fast ease-out [grid-area:1/1]",
        !show && "opacity-0",
        className,
      )}
    />
  );
}

export default LeadTable;
