"use client";

import { useRef } from "react";
import { Play } from "lucide-react";
import { cn } from "../../lib/cn";

type Bezier = [number, number, number, number];

/** The values of the --ease and --dur tokens in globals.css. */
const curves: { name: string; p: Bezier; use: string; tone: string }[] = [
  {
    name: "--ease-out",
    p: [0.23, 1, 0.32, 1],
    use: "Anything entering or responding to a press",
    tone: "tone-blue",
  },
  {
    name: "--ease-in-out",
    p: [0.77, 0, 0.175, 1],
    use: "Anything moving across the screen",
    tone: "tone-violet",
  },
  {
    name: "--ease-drawer",
    p: [0.32, 0.72, 0, 1],
    use: "Sheets, when a spring would be overkill",
    tone: "tone-amber",
  },
  {
    name: "ease-in",
    p: [0.42, 0, 1, 1],
    use: "Not used here. Shown to compare",
    tone: "tone-plain",
  },
];

const durations = [
  { name: "--dur-fast", ms: 120, use: "Press feedback, hover colour" },
  { name: "--dur", ms: 180, use: "Tooltips, small popovers" },
  { name: "--dur-slow", ms: 260, use: "Thumbs, dropdowns, card lift" },
];

const SLOWED = 1000;
const css = (p: Bezier) => `cubic-bezier(${p.join(", ")})`;

/** Runs every [data-to] inside the element from its start, together. */
function play(root: HTMLElement | null) {
  root?.querySelectorAll<HTMLElement>("[data-to]").forEach((el) => {
    el.getAnimations().forEach((a) => a.cancel());
    el.animate([{ transform: "none" }, { transform: el.dataset.to }], {
      duration: Number(el.dataset.ms),
      easing: el.dataset.ease,
      fill: "forwards",
    });
  });
}

function PlayButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-11 items-center gap-2 rounded-md border border-line bg-surface px-4 text-[14px] font-medium text-fg transition-[transform,background-color] duration-fast ease-out hover:bg-surface-hover active:scale-[0.97] motion-reduce:hidden"
    >
      <Play size={14} aria-hidden />
      {children}
    </button>
  );
}

/*
 * A dot rides on a layer the size of its plot, so a percentage moves it exactly
 * that far. The layer ends up outside the plot: it takes no clicks, and the card
 * around it clips it.
 */

/** A dot that crosses its track. The box is the track less one dot, so 100% is the far end. */
function Track({ ms, ease }: { ms: number; ease: string }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none relative h-3 rounded-full bg-fg/10"
    >
      <div
        data-to="translateX(100%)"
        data-ms={ms}
        data-ease={ease}
        className="absolute inset-y-0 left-0 right-3"
      >
        <span className="block h-3 w-3 rounded-full bg-fg" />
      </div>
    </div>
  );
}

function Curve({ p }: { p: Bezier }) {
  const [x1, y1, x2, y2] = p.map((n) => n * 100);
  return (
    <div aria-hidden className="pointer-events-none relative aspect-square">
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full overflow-visible text-fg"
        fill="none"
        stroke="currentColor"
      >
        <path
          d="M0 0V100H100"
          strokeOpacity={0.2}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={`M0 100C${x1} ${100 - y1} ${x2} ${100 - y2} 100 0`}
          strokeWidth={2.5}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {/* Time runs across at a constant speed and progress runs up on the
          curve's own easing, so the dot stays on the line. */}
      <div
        data-to="translateX(100%)"
        data-ms={SLOWED}
        data-ease="linear"
        className="absolute inset-0"
      >
        <div
          data-to="translateY(-100%)"
          data-ms={SLOWED}
          data-ease={css(p)}
          className="absolute inset-0"
        >
          <span className="absolute -bottom-1.5 -left-1.5 h-3 w-3 rounded-full bg-accent" />
        </div>
      </div>
    </div>
  );
}

export default function MotionLab() {
  const easing = useRef<HTMLDivElement>(null);
  const duration = useRef<HTMLDivElement>(null);

  return (
    <>
      <div ref={easing}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="title text-[17px]">Easing</h3>
          <PlayButton onClick={() => play(easing.current)}>
            Play, slowed to one second
          </PlayButton>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {curves.map((c) => (
            <li
              key={c.name}
              className={cn(
                "flex flex-col overflow-hidden rounded-lg p-4 sm:p-5",
                c.tone,
              )}
            >
              <div className="px-1 pt-1">
                <Curve p={c.p} />
              </div>
              <div className="mt-5">
                <Track ms={SLOWED} ease={css(c.p)} />
              </div>
              <p className="mono mt-4 text-[13px] font-medium text-fg">
                {c.name}
              </p>
              <p className="mono mt-1 text-[11px] leading-relaxed text-dim">
                {css(c.p)}
              </p>
              <p className="mt-2 text-[13px] leading-snug text-muted">
                {c.use}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div
        ref={duration}
        className="mt-4 overflow-hidden rounded-lg border border-line bg-surface p-5 sm:p-7"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h3 className="title text-[17px]">Duration</h3>
          <PlayButton onClick={() => play(duration.current)}>
            Play at real speed
          </PlayButton>
        </div>
        <ul className="space-y-6">
          {durations.map((d) => (
            <li
              key={d.name}
              className="grid gap-3 sm:grid-cols-[240px_minmax(0,1fr)] sm:items-center sm:gap-8"
            >
              <div>
                <p className="mono text-[13px] text-fg">
                  {d.name} <span className="text-dim">{d.ms}ms</span>
                </p>
                <p className="mt-1 text-[13px] text-muted">{d.use}</p>
              </div>
              <Track ms={d.ms} ease={css(curves[0].p)} />
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-4 hidden text-[13px] text-dim motion-reduce:block">
        Your device asks for less motion, so nothing here plays.
      </p>
    </>
  );
}
