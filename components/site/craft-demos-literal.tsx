"use client";

import { useEffect, useState } from "react";
import { CrumbTrail, type Crumb } from "../craft/crumb-trail";
import { DominoDelete } from "../craft/domino-delete";
import { Ember } from "../craft/ember";
import { SpinningTop } from "../craft/spinning-top";
import { TokenBucket } from "../craft/token-bucket";
import { button } from "./craft-sides";

/** Rows that keep coming for as long as it is plugged in. */
export function useRows() {
  const [plugged, setPlugged] = useState(true);
  const [rows, setRows] = useState(4812);
  useEffect(() => {
    if (!plugged) return;
    const timer = setInterval(
      () => setRows((n) => n + 17 + Math.floor(Math.random() * 25)),
      700,
    );
    return () => clearInterval(timer);
  }, [plugged]);
  return { rows, plugged, setPlugged };
}

export function TopDemo() {
  const { rows, plugged, setPlugged } = useRows();
  return (
    <div className="grid justify-items-center">
      <SpinningTop beat={rows} onRetry={() => setPlugged(true)}>
        {rows.toLocaleString("en-US")} leads read
      </SpinningTop>
      <button
        type="button"
        onClick={() => setPlugged((on) => !on)}
        className={button}
      >
        {plugged ? "Pull the plug" : "Plug it back in"}
      </button>
    </div>
  );
}

export function BucketDemo() {
  return (
    <TokenBucket size={5} every={3500} onTake={() => {}}>
      Look up a lead
    </TokenBucket>
  );
}

/** How long ago, in the words a list would use. */
export const ago = (days: number) =>
  days === 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;

export function EmberDemo() {
  const [days, setDays] = useState(6);
  const label = `Last message ${ago(days)}`;
  return (
    <div className="grid w-[230px] max-w-full justify-items-center">
      <Ember age={days} cold={14} label={label} className="w-full" />
      <p className="mt-3 text-center text-[14px] text-fg">
        Hannah Cole
        <span className="block text-[13px] tabular-nums text-muted">
          {label}
        </span>
      </p>
      <input
        type="range"
        min={0}
        max={14}
        value={days}
        aria-label="Days since the last message"
        aria-valuetext={ago(days)}
        onChange={(e) => setDays(Number(e.target.value))}
        className="h-11 w-full accent-[rgb(var(--accent))]"
      />
      <button type="button" onClick={() => setDays(0)} className={button}>
        Follow up
      </button>
    </div>
  );
}

export const FALLS = [
  "1 campaign",
  "3 lists",
  "212 leads",
  "38 replies",
  "9 notes",
];

export function DominoDemo() {
  return (
    <DominoDelete falls={FALLS} onDelete={() => {}}>
      Hold to delete
    </DominoDelete>
  );
}

export const PATH: Crumb[] = [
  "Home",
  "Campaigns",
  "Surat",
  "Replies",
  "Hannah",
].map((label) => ({ label, href: `#${label.toLowerCase()}` }));

/** How deep a link goes, so a press can be turned into a trail. */
export const depthOf = (href: string) =>
  PATH.findIndex((c) => c.href === href) + 1;

export function CrumbsDemo() {
  const [depth, setDepth] = useState(PATH.length);
  return (
    // Room for the whole trail, so nothing moves as the end of it goes.
    <div className="grid gap-5">
      <CrumbTrail
        trail={PATH.slice(0, depth)}
        onGo={(href) => setDepth(depthOf(href))}
        className="min-h-[88px] text-[17px] sm:min-h-0"
      />
      <div className="grid h-11 place-items-center">
        {depth === PATH.length ? (
          <p className="text-[14px] text-muted">
            Press Campaigns, as if by mistake.
          </p>
        ) : (
          <button
            type="button"
            onClick={() => setDepth(PATH.length)}
            className={button}
          >
            Walk back down
          </button>
        )}
      </div>
    </div>
  );
}
