"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { paint, useFrame, type Parts } from "./use-frame";
import { useReducedMotion } from "./use-spring";

export type Crumb = { label: string; href: string };
const NONE: Crumb[] = [];

type Props = {
  /** Where you are, from the top down. The last one is this page. */
  trail: Crumb[];
  /** Follow a crumb without a page load. Leave it out and they are plain links. */
  onGo?: (href: string) => void;
  /** How long the way back down stays open, in ms. */
  keep?: number;
  className?: string;
};

/**
 * Breadcrumbs that remember how deep you were.
 *
 * Press a parent and an ordinary breadcrumb throws the rest of the path away,
 * so one press on the wrong word costs you three to get back. Here the crumbs
 * behind you stay on the ground for a few seconds, and they still work.
 *
 * In the story the name comes from, birds ate the crumbs. So a sparrow is the
 * countdown: it takes them from the far end, one at a time. Reach for one and it
 * backs off, because the person reaching is the one it must not vanish on.
 *
 * Give it the current path and nothing else. It works out what you left by
 * comparing that path with the last one.
 */
export function CrumbTrail({ trail, onGo, keep = 7000, className }: Props) {
  const nav = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const bird = useRef<Bird>({ ...AWAY });
  const still = useReducedMotion();
  const [held, setHeld] = useState(false);

  const here = trail.map((c) => c.href).join("\n");
  const [path, setPath] = useState({ here, trail, left: NONE, dropped: 0 });
  if (path.here !== here) {
    const known = [...path.trail, ...path.left];
    const same = trail.every((c, i) => c.href === known[i]?.href);
    const left = same ? known.slice(trail.length) : NONE;
    setPath({ here, trail, left, dropped: left.length });
    setHeld(false);
  }
  const { left, dropped } = path;

  // The first bite comes later than the rest: you need a moment to notice.
  const every = (keep * 0.6) / Math.max(1, dropped);
  const bite = useRef({ in: 0, at: Infinity });
  useEffect(() => {
    bite.current.in = keep * 0.4 + every;
  }, [here, keep, every]);
  useEffect(() => {
    if (!left.length || held) return;
    const next = bite.current;
    const from = performance.now();
    let eaten = false;
    next.at = from + next.in;
    const timer = setTimeout(() => {
      eaten = true;
      next.in = every;
      setPath((p) => ({ ...p, left: p.left.slice(0, -1) }));
    }, next.in);
    return () => {
      clearTimeout(timer);
      next.at = Infinity;
      if (!eaten) next.in -= performance.now() - from;
    };
  }, [left, held, every]);

  const wake = useFrame(nav, (seconds, now) => {
    const b = bird.current;
    if (still || !nav.current || !svg.current) return false;
    const moving = live(b, seconds, ground(nav.current), bite.current.at - now);
    const size = svg.current.clientWidth / 34;
    svg.current.style.transform = `translate(${(b.x - 17 * size).toFixed(1)}px, ${(b.y - 29 * size).toFixed(1)}px)`;
    paint(svg.current, pose(b));
    return moving;
  });
  useEffect(wake, [wake, left, held, still]);

  const link = (crumb: Crumb) => ({
    href: crumb.href,
    onClick: (e: React.MouseEvent) => {
      if (!onGo || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      onGo(crumb.href);
    },
  });

  return (
    <nav
      ref={nav}
      aria-label="Breadcrumb"
      className={cn("relative text-[15px]", className)}
    >
      <ol className="flex flex-wrap items-center">
        {trail.map((crumb, i) => (
          <li key={crumb.href} className="flex items-center">
            {i ? <Bread seed={i} /> : null}
            {i === trail.length - 1 ? (
              <span
                aria-current="page"
                className="flex min-h-[44px] items-center font-medium text-fg"
              >
                {crumb.label}
              </span>
            ) : (
              <a
                {...link(crumb)}
                className="flex min-h-[44px] items-center text-muted underline decoration-transparent underline-offset-4 transition-colors duration-fast ease-out hover:text-fg hover:decoration-line-strong"
              >
                {crumb.label}
              </a>
            )}
          </li>
        ))}
        {left.map((crumb, i) => (
          <li
            key={crumb.href}
            data-left
            className="flex items-center"
            onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
            onPointerLeave={() => setHeld(false)}
          >
            <Bread seed={trail.length + i} />
            <a
              {...link(crumb)}
              onFocus={(e) =>
                e.target.matches(":focus-visible") && setHeld(true)
              }
              onBlur={() => setHeld(false)}
              className="flex min-h-[44px] items-center text-muted underline decoration-muted/60 decoration-dashed underline-offset-4 transition-colors duration-fast ease-out hover:text-fg"
            >
              <span className="sr-only">Back down to </span>
              {crumb.label}
            </a>
          </li>
        ))}
      </ol>
      <p role="status" className="sr-only">
        {left.length
          ? `You can still go back down to ${left[left.length - 1].label}.`
          : ""}
      </p>
      <Sparrow ref={svg} />
    </nav>
  );
}

/** Crust below, bread on top. */
const BITS = [
  [
    "M1,8.6C.4,5 3,2.6 6,3.2C8.4,1.8 11.4,3.6 11,6.4C11.2,9.4 8,10.6 5.4,10C3.2,10.6 1.4,10.2 1,8.6Z",
    "M2.2,7.4C2,5 4,3.8 6.2,4.4C8.2,3.2 10.2,4.8 9.8,6.8C9.4,8.6 6.8,8.2 5.6,8.4C4,8.8 2.6,8.8 2.2,7.4Z",
  ],
  [
    "M12.6,8.4C12.4,6.6 14.6,5.8 16,6.6C17.8,6.8 18,9 16.8,9.8C15.2,10.6 12.8,10.2 12.6,8.4Z",
    "M13.6,7.9C13.8,6.9 15,6.9 15.9,7.3C16.9,7.5 16.8,8.6 16.1,8.8C15,9 13.6,8.9 13.6,7.9Z",
  ],
  [
    "M11.6,2.6C11.6,1.2 13.6,.8 14.2,2C14.6,3.2 13.4,4.2 12.4,3.8Z",
    "M12.2,2.4C12.6,1.7 13.4,1.8 13.5,2.4C13.4,3 12.4,3.2 12.2,2.4Z",
  ],
];

/** A few crumbs, turned a little differently every time. */
function Bread({ seed }: { seed: number }) {
  return (
    <svg
      viewBox="0 0 18 11"
      aria-hidden
      className="mx-[0.5em] mt-[0.3em] h-[0.85em] w-[1.39em] shrink-0 overflow-visible"
    >
      <g transform={seed % 2 ? undefined : "matrix(-1 0 0 1 18 0)"}>
        {BITS.map(([crust, bread]) => (
          <g key={crust} transform={`rotate(${((seed * 47) % 50) - 25} 9 6)`}>
            <path d={crust} className="fill-amber-700" />
            <path d={bread} className="fill-amber-200" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/* The sparrow -------------------------------------------------------------- */

type Spot = { x: number; y: number };
type Bird = Spot & {
  doing: "away" | "standing" | "flying" | "eating" | "leaving";
  /** How far through that it is, from 0 to 1. */
  t: number;
  from: Spot;
  to: Spot;
  time: number;
};
const AWAY: Bird = {
  doing: "away",
  t: 0,
  x: 0,
  y: 0,
  from: { x: 0, y: 0 },
  to: { x: 0, y: 0 },
  time: 0,
};

/** Where the last crumb is, and the free ground after its word. */
function ground(nav: HTMLElement): { crumb: Spot; perch: Spot } | null {
  const items = nav.querySelectorAll<HTMLElement>("[data-left]");
  const item = items[items.length - 1];
  if (!item) return null;
  const box = nav.getBoundingClientRect();
  const word = item.getBoundingClientRect();
  const crumb = item.querySelector("svg")!.getBoundingClientRect();
  const em = crumb.height / 0.85;
  const y = word.top - box.top + word.height / 2 + em * 0.42;
  return {
    crumb: { x: crumb.left - box.left + em * 1.75, y },
    perch: { x: Math.min(word.right - box.left + em * 1.5, box.width), y },
  };
}

/** One frame of its life. False when it is gone and there is nothing to eat. */
function live(
  b: Bird,
  seconds: number,
  spots: ReturnType<typeof ground>,
  untilBite: number,
) {
  b.time += seconds;
  const go = (doing: Bird["doing"], to: Spot = b) =>
    Object.assign(b, { doing, t: 0, from: { x: b.x, y: b.y }, to: { ...to } });

  if (b.doing === "away") {
    if (!spots) return false;
    if (untilBite < 60_000) {
      Object.assign(b, { x: spots.perch.x + 150, y: spots.perch.y - 130 });
      go("flying", spots.perch);
    }
    return true;
  }
  if (!spots && b.doing !== "leaving" && b.doing !== "eating") {
    go("leaving", { x: b.x - 150, y: b.y - 150 });
  }
  if (b.doing === "standing" && spots) {
    const eat = untilBite < 640;
    const goal = eat ? spots.crumb : spots.perch;
    if (Math.hypot(goal.x - b.x, goal.y - b.y) > 6) go("flying", goal);
    else if (eat && untilBite < 190) go("eating");
    return true;
  }

  const far = Math.hypot(b.to.x - b.from.x, b.to.y - b.from.y);
  const lasts = { flying: 0.2 + far / 620, eating: 0.42, leaving: 0.75 }[
    b.doing as "flying" | "eating" | "leaving"
  ];
  b.t = Math.min(1, b.t + seconds / lasts);
  if (b.doing === "flying" || b.doing === "leaving") {
    const t = b.doing === "leaving" ? b.t ** 1.6 : 1 - (1 - b.t) ** 1.8;
    const arc = b.doing === "leaving" ? 0 : Math.min(26, far * 0.3);
    b.x = b.from.x + (b.to.x - b.from.x) * t;
    b.y = b.from.y + (b.to.y - b.from.y) * t - arc * 4 * t * (1 - t);
  }
  if (b.t === 1) {
    if (b.doing === "leaving") Object.assign(b, AWAY);
    else go("standing");
  }
  return true;
}

/** It faces left, towards the next crumb. */
function pose(b: Bird): Parts {
  const flying = b.doing === "flying" || b.doing === "leaving";
  // Sparrows look about in jerks: hold, then snap to the next pose.
  const look = Math.sin(Math.floor(b.time * 2.3) * 12.9) * 9;
  const peck =
    b.doing === "eating" ? Math.sin(Math.PI * Math.min(1, b.t * 1.5)) : 0;
  const body = flying ? 16 : -64 * peck + look * 0.25;
  const flap = flying ? Math.sin(b.time * 82) : 0;
  const fade = b.doing === "leaving" ? Math.min(1, (1 - b.t) * 4) : 1;
  const f = (n: number) => n.toFixed(2);
  return {
    torso: { transform: `rotate(${f(body)} 17 20)` },
    head: { transform: `rotate(${f(flying ? -14 : look)} 12 11)` },
    legs: { opacity: flying ? "0" : "1" },
    folded: { opacity: flying ? "0" : "1" },
    wing: {
      opacity: flying ? "1" : "0",
      transform: `translate(0 13) scale(1 ${f(flap)}) translate(0 -13)`,
    },
    bird: { opacity: b.doing === "away" ? "0" : f(fade) },
  };
}

function Sparrow({ ref }: { ref: React.Ref<SVGSVGElement> }) {
  return (
    <svg
      ref={ref}
      viewBox="0 0 34 30"
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 h-[2.1em] w-[2.38em] overflow-visible"
    >
      <g data-part="bird" opacity="0">
        <path
          data-part="legs"
          d="M15.5,23L14.8,28.6M12.6,28.9H16.4M19,23.4L19.2,28.6M17,28.9H20.8"
          fill="none"
          strokeWidth="1.1"
          strokeLinecap="round"
          className="stroke-orange-400"
        />
        <g data-part="torso">
          <path
            d="M24,14L33.5,10.5L34,13.6L25,19Z"
            className="fill-stone-700"
          />
          <path
            d="M7,12C7,7 12,6 16.5,8C23,9.5 27.5,13 26.5,18C25.5,23 19,25.6 14,24.4C9,23.2 6.6,18 7,12Z"
            className="fill-stone-300"
          />
          <path
            d="M10,6C16,5 25,10 27,16.5C22,14 14,13 10,12Z"
            className="fill-amber-800"
          />
          <g data-part="folded">
            <path
              d="M13,13C19,10.5 27,14 30,18.2C25,21.4 16,21.6 13.6,17.6C12.9,16.2 12.6,14.4 13,13Z"
              className="fill-amber-900"
            />
            <path
              d="M14.4,15.4C16.6,16.6 18.4,16.9 20.6,16.4"
              fill="none"
              strokeWidth="1.2"
              strokeLinecap="round"
              className="stroke-stone-100"
            />
          </g>
          <path
            data-part="wing"
            d="M12.5,13C13,5 19,-4 29,-8C29.5,1 26.5,10 20.5,14.6Z"
            className="fill-amber-900"
          />
          <g data-part="head">
            <circle cx="10.4" cy="9.4" r="5.9" className="fill-stone-200" />
            <path
              d="M5.2,6.6C7,2.6 13.6,2.2 15.9,7.2C16.6,9 16.4,11 15.6,12.6C14.4,9.6 12,7.6 5.2,6.6Z"
              className="fill-amber-800"
            />
            <path
              d="M5.2,6.6C7,2.8 12,2.4 14.2,4.8C12,5.4 9,6.4 5.2,6.6Z"
              className="fill-stone-500"
            />
            <path
              d="M4.8,10.6C6,10.8 7.6,11.6 8.6,14.8C6.4,15 4.6,13.4 4.8,10.6Z"
              className="fill-stone-900"
            />
            <path d="M5.4,7.2L.6,9.8L5.2,11.2Z" className="fill-stone-800" />
            <circle cx="8.2" cy="8.4" r="1.05" className="fill-stone-950" />
            <circle cx="7.9" cy="8.1" r=".34" fill="white" />
          </g>
        </g>
      </g>
    </svg>
  );
}

export default CrumbTrail;
