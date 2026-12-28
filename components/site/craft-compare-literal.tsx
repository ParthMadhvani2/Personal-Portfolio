"use client";

import { useRef, useState } from "react";
import { ChevronRight, LoaderCircle } from "lucide-react";
import { cn } from "../../lib/cn";
import { CrumbTrail } from "../craft/crumb-trail";
import { DominoDelete } from "../craft/domino-delete";
import { Ember } from "../craft/ember";
import { SpinningTop } from "../craft/spinning-top";
import { TokenBucket } from "../craft/token-bucket";
import { ago, depthOf, FALLS, PATH, useRows } from "./craft-demos-literal";
import { button, Sides, type Props } from "./craft-sides";

export function SpinnerCompare({ text }: Props) {
  const { rows, plugged, setPlugged } = useRows();
  const read = `${rows.toLocaleString("en-US")} leads read`;
  return (
    <Sides
      text={text}
      control={
        <button
          type="button"
          onClick={() => setPlugged((on) => !on)}
          className={cn(button, "min-w-[168px]")}
        >
          {plugged ? "Cut the connection" : "Connect it again"}
        </button>
      }
      without={
        <div className="grid justify-items-center gap-6">
          <LoaderCircle
            size={56}
            strokeWidth={1.75}
            aria-hidden
            className="animate-spin text-muted"
          />
          <p className="text-[14px] tabular-nums text-fg">{read}</p>
        </div>
      }
    >
      <SpinningTop beat={rows} onRetry={() => setPlugged(true)}>
        {read}
      </SpinningTop>
    </Sides>
  );
}

const SIZE = 5;
const EVERY = 3500;

export function LimitCompare({ text }: Props) {
  const server = useRef({ level: SIZE, at: 0 });
  const [answer, setAnswer] = useState({ ok: true, found: 0 });

  // The same limit on both sides. This one is only ever on the server.
  const ask = () => {
    const { level, at } = server.current;
    const now = performance.now();
    const left = Math.min(SIZE, level + (now - at) / EVERY);
    const ok = left >= 1;
    server.current = { level: ok ? left - 1 : left, at: now };
    setAnswer((a) => ({ ok, found: a.found + (ok ? 1 : 0) }));
  };

  return (
    <Sides
      text={text}
      without={
        <div className="grid justify-items-center gap-3">
          <button type="button" onClick={ask} className={button}>
            Look up a lead
          </button>
          <p role="status" className="min-h-[20px] text-[14px]">
            {answer.ok ? (
              <span className="text-muted">
                {answer.found ? `Lead ${answer.found} found` : ""}
              </span>
            ) : (
              <span className="text-fg">Error 429: Too Many Requests</span>
            )}
          </p>
        </div>
      }
    >
      <TokenBucket size={SIZE} every={EVERY} onTake={() => {}}>
        Look up a lead
      </TokenBucket>
    </Sides>
  );
}

const PEOPLE = [
  { name: "Priya Raman", days: 4 },
  { name: "Jonas Weber", days: 11 },
  { name: "Amara Obi", days: 1 },
  { name: "Luca Ferri", days: 8 },
  { name: "Hannah Cole", days: 14 },
];
const COLD = 14;

export function ColdCompare({ text }: Props) {
  const [passed, setPassed] = useState(0);
  const allCold = PEOPLE.every((p) => p.days + passed >= COLD);

  const list = (coals: boolean) => (
    <ul className="w-full max-w-[300px] divide-y divide-line rounded-md border border-line bg-surface">
      {PEOPLE.map(({ name, days }) => {
        const age = days + passed;
        return (
          <li
            key={name}
            className="flex min-h-[52px] items-center gap-3 px-3 text-[14px]"
          >
            {coals ? (
              <Ember
                age={age}
                cold={COLD}
                label={age < COLD ? "Still warm" : "Cold"}
                className="w-10 shrink-0"
              />
            ) : null}
            <span className="min-w-0 flex-1 truncate text-fg">{name}</span>
            <span className="tabular-nums text-muted">{ago(age)}</span>
          </li>
        );
      })}
    </ul>
  );

  return (
    <Sides
      text={text}
      control={
        <button
          type="button"
          onClick={() => setPassed((n) => (allCold ? 0 : n + 1))}
          className={cn(button, "min-w-[150px]")}
        >
          {allCold ? "Start again" : "Let a day pass"}
        </button>
      }
      without={list(false)}
    >
      {list(true)}
    </Sides>
  );
}

export function DeleteCompare({ text }: Props) {
  const [gone, setGone] = useState(false);
  return (
    <Sides
      text={text}
      without={
        <div className="grid min-h-[156px] w-full max-w-[320px] content-center gap-3 rounded-lg border border-line bg-surface p-4 shadow-md">
          <p className="text-[15px] font-medium text-fg">
            {gone ? "Campaign deleted" : "Delete this campaign?"}
          </p>
          <p className="text-[13px] leading-relaxed text-muted">
            {gone
              ? "3 lists, 212 leads, 38 replies and 9 notes went with it."
              : "This also deletes 3 lists, 212 leads, 38 replies and 9 notes. You cannot undo this."}
          </p>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setGone((g) => !g)}
              className={
                gone
                  ? button
                  : "min-h-[44px] rounded-md bg-red-600 px-4 text-[14px] font-medium text-white transition-[transform,background-color] duration-fast ease-out hover:bg-red-700 active:scale-[0.97]"
              }
            >
              {gone ? "Show it again" : "Delete"}
            </button>
          </div>
        </div>
      }
    >
      <DominoDelete falls={FALLS} onDelete={() => {}} className="w-full">
        Hold to delete
      </DominoDelete>
    </Sides>
  );
}

/** Room for the whole trail, so neither side moves as it gets shorter. */
const TRAIL = "min-h-[88px] w-full max-w-[440px] lg:min-h-0";

export function TrailCompare({ text }: Props) {
  const [plain, setPlain] = useState(PATH.length);
  const [kept, setKept] = useState(PATH.length);

  /** The page itself: the only other way down is one level at a time. */
  const page = (depth: number, open: (depth: number) => void) => (
    <div className="grid min-h-[92px] w-full max-w-[300px] content-center rounded-md border border-line bg-surface p-3">
      {depth < PATH.length ? (
        <button
          type="button"
          onClick={() => open(depth + 1)}
          className="flex min-h-[44px] items-center justify-between rounded-sm px-2 text-[14px] text-fg transition-colors duration-fast ease-out hover:bg-surface-hover"
        >
          Open {PATH[depth].label}
          <ChevronRight size={16} aria-hidden className="text-muted" />
        </button>
      ) : (
        <p className="px-2 text-[14px] text-muted">You are on Hannah’s page.</p>
      )}
    </div>
  );

  return (
    <Sides
      text={text}
      without={
        <div className="grid w-full justify-items-center gap-5">
          <nav
            aria-label="Ordinary breadcrumb"
            className={cn("text-[15px]", TRAIL)}
          >
            <ol className="flex flex-wrap items-center">
              {PATH.slice(0, plain).map((crumb, i) => (
                <li key={crumb.href} className="flex items-center">
                  {i ? (
                    <ChevronRight
                      size={14}
                      aria-hidden
                      className="mx-1.5 text-muted"
                    />
                  ) : null}
                  {i === plain - 1 ? (
                    <span
                      aria-current="page"
                      className="flex min-h-[44px] items-center font-medium text-fg"
                    >
                      {crumb.label}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPlain(i + 1)}
                      className="min-h-[44px] text-muted underline decoration-transparent underline-offset-4 transition-colors duration-fast ease-out hover:text-fg hover:decoration-line-strong"
                    >
                      {crumb.label}
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          {page(plain, setPlain)}
        </div>
      }
    >
      <div className="grid w-full justify-items-center gap-5">
        <CrumbTrail
          trail={PATH.slice(0, kept)}
          onGo={(href) => setKept(depthOf(href))}
          className={TRAIL}
        />
        {page(kept, setKept)}
      </div>
    </Sides>
  );
}
