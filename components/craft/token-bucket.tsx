"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { paint, useFrame, type Parts } from "./use-frame";
import { useReducedMotion } from "./use-spring";

type Props = {
  /** How many requests the bucket holds. */
  size: number;
  /** How long one takes to come back, in ms. */
  every: number;
  /** Send it. Called only when there is one to take. */
  onTake: () => void;
  /** What one request does, e.g. "Ask". */
  children: React.ReactNode;
  /** What the server says is left, from its RateLimit-Remaining header. */
  left?: number;
  className?: string;
};

/**
 * A rate limit you can see.
 *
 * Servers count requests with a token bucket: it holds so many, each request
 * takes one, and they come back at a steady rate. The page shows none of that
 * until a request fails. So here is the bucket. A request is a mug of water, the
 * tap is the refill, and the level is worked out with the same sum the server
 * does. You can see that waiting works, and how long it will take.
 *
 * Taking from an empty bucket is refused with the seconds left. The button stays
 * in the tab order, because someone who has to wait needs to be told so.
 */
export function TokenBucket({
  size,
  every,
  onTake,
  children,
  left,
  className,
}: Props) {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  const still = useReducedMotion();
  const last = useRef({ level: left ?? size, at: 0 });
  const scene = useRef<Scene>({ ...FULL, level: (left ?? size) / size });
  const [level, setLevel] = useState(left ?? size);
  /** The wait it gave when it last said no, in seconds. */
  const [refused, setRefused] = useState(0);

  /** The whole algorithm: what was left, plus what has run in since. */
  const read = useCallback(
    () =>
      Math.min(
        size,
        last.current.level + (performance.now() - last.current.at) / every,
      ),
    [size, every],
  );

  const wake = useFrame(svg, (seconds) => {
    const s = scene.current;
    const moving = still
      ? rest(s, read() / size)
      : pour(s, read() / size, seconds);
    paint(svg.current, pose(s, size));
    return moving;
  });
  useEffect(wake, [wake, level, still]);

  useEffect(() => {
    if (left === undefined) return;
    last.current = { level: left, at: performance.now() };
    setLevel(left);
  }, [left]);

  const wait = (1 - (level % 1)) * every;
  useEffect(() => {
    if (level >= size) return;
    const timer = setTimeout(() => setLevel(read()), (wait % 1000 || 1000) + 5);
    return () => clearTimeout(timer);
  }, [level, size, wait, read]);

  const take = () => {
    const now = read();
    const dry = now < 1;
    const s = scene.current;
    s.scoop = { t: 0, from: s.mug, dry };
    setRefused(dry ? Math.ceil(((1 - now) * every) / 1000) : 0);
    if (dry) return wake();
    last.current = { level: now - 1, at: performance.now() };
    setLevel(now - 1);
    onTake();
  };

  const count = Math.floor(level);
  const seconds = Math.ceil(wait / 1000);
  // Drawn on the server too, so it is there before any script runs.
  const [first] = useState(() => pose(scene.current, size));
  const part = (name: string) => ({ "data-part": name, ...first[name] });
  const mug = (
    <>
      <path
        d="M14,-9C33,-13 33,13 12,9"
        fill="none"
        strokeWidth="5"
        className="stroke-red-700"
      />
      <path d={MUG} className="fill-red-500" />
      <path d={MUG} fill={`url(#${id})`} />
      <ellipse cy="-14" rx="17" ry="5" className="fill-red-900" />
    </>
  );

  return (
    <div className={cn("grid justify-items-center gap-3", className)}>
      <svg
        ref={svg}
        viewBox="0 4 240 208"
        aria-hidden
        className="w-[240px] max-w-full overflow-visible"
      >
        <defs>
          <linearGradient id={id}>
            <stop offset="0" stopColor="black" stopOpacity="0.28" />
            <stop offset="0.14" stopColor="black" stopOpacity="0" />
            <stop offset="0.15" stopColor="white" stopOpacity="0" />
            <stop offset="0.23" stopColor="white" stopOpacity="0.42" />
            <stop offset="0.34" stopColor="white" stopOpacity="0" />
            <stop offset="0.5" stopColor="black" stopOpacity="0" />
            <stop offset="1" stopColor="black" stopOpacity="0.34" />
          </linearGradient>
          <linearGradient id={`${id}-pipe`} x2="0" y2="1">
            <stop offset="0" stopColor="white" stopOpacity="0.2" />
            <stop offset="0.3" stopColor="white" stopOpacity="0.75" />
            <stop offset="0.55" stopColor="black" stopOpacity="0" />
            <stop offset="1" stopColor="black" stopOpacity="0.4" />
          </linearGradient>
          <radialGradient id={`${id}-floor`}>
            <stop offset="0" stopColor="black" stopOpacity="0.34" />
            <stop offset="0.7" stopColor="black" stopOpacity="0.13" />
            <stop offset="1" stopColor="black" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="124" cy="193" rx="72" ry="17" fill={`url(#${id}-floor)`} />
        <ellipse {...part("puddle")} className="fill-sky-400" />
        <path
          d="M55,92C58,30 182,30 185,92"
          fill="none"
          strokeWidth="2.5"
          className="stroke-zinc-400"
        />

        {/* The far wall, seen through the opening and through the plastic. */}
        <path d={BUCKET} className="fill-blue-300" />
        <ellipse cx="120" cy="92" rx="66" ry="18" className="fill-blue-800" />
        <path {...part("water")} className="fill-blue-500" />
        <ellipse {...part("surface")} className="fill-sky-300" />
        <ellipse
          {...part("ripple")}
          fill="none"
          stroke="white"
          strokeWidth="1.4"
        />
        <path
          {...part("stream")}
          fill="none"
          strokeWidth="6.5"
          strokeLinecap="round"
          className="stroke-sky-400"
        />
        <path
          {...part("glint")}
          fill="none"
          stroke="white"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <g {...part("mug-in")}>{mug}</g>
        <path {...part("front")} className="fill-blue-500/60" />

        <path d={WALL} className="fill-blue-500/30" />
        <path d={WALL} fill={`url(#${id})`} />
        <path
          {...part("marks")}
          fill="none"
          stroke="white"
          strokeOpacity="0.85"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <ellipse
          cx="120"
          cy="92"
          rx="66"
          ry="18"
          fill="none"
          strokeWidth="6"
          className="stroke-blue-600"
        />
        <path
          d="M56,97A66,18 0 0 0 184,97"
          fill="none"
          stroke="white"
          strokeOpacity="0.35"
          strokeWidth="1.6"
        />

        <path
          {...part("poured")}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          className="stroke-sky-400"
        />
        <g {...part("mug-out")}>
          {mug}
          <ellipse
            {...part("carried")}
            cy="-13"
            rx="14.5"
            ry="4"
            className="fill-sky-300"
          />
        </g>

        <Tap shade={`url(#${id}-pipe)`} handle={part("handle")} />
      </svg>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={take}
          aria-disabled={count < 1 || undefined}
          aria-describedby={`${id}-left`}
          className={cn(
            "h-11 rounded-md bg-fg px-5 text-[14px] font-medium text-bg transition-[transform,opacity] duration-fast ease-out active:scale-[0.97]",
            count < 1 && "opacity-60",
          )}
        >
          {children}
        </button>
        <p id={`${id}-left`} className="min-w-[116px] text-[13px] text-muted">
          <span className="block text-[15px] font-medium tabular-nums text-fg">
            {count} of {size} left
          </span>
          <span className="tabular-nums">
            {level >= size ? "The bucket is full" : `One more in ${seconds} s`}
          </span>
        </p>
      </div>
      {/* The wait as it was, or a screen reader would read out every second. */}
      <p role="status" className="sr-only">
        {!refused
          ? ""
          : count
            ? "Ready again."
            : `Empty. Wait ${refused} ${refused === 1 ? "second" : "seconds"}.`}
      </p>
    </div>
  );
}

function Tap({
  shade,
  handle,
}: {
  shade: string;
  handle: Record<string, string>;
}) {
  const pipe =
    "M226,27H158C140,27 134,33 134,44V52H122V42C122,24 134,15 154,15H226Z";
  return (
    <g>
      <path d={pipe} className="fill-zinc-400" />
      <path d={pipe} fill={shade} />
      <rect
        x="120"
        y="50"
        width="16"
        height="5"
        rx="2"
        className="fill-zinc-500"
      />
      <rect
        x="222"
        y="6"
        width="7"
        height="30"
        rx="3"
        className="fill-zinc-500"
      />
      <rect
        x="164"
        y="4"
        width="10"
        height="13"
        rx="2"
        className="fill-zinc-500"
      />
      <rect {...handle} y="-1" height="7" rx="3.5" className="fill-red-600" />
    </g>
  );
}

/* The plastic -------------------------------------------------------------- */

/** Half width of the bucket at a height, and how open its circle looks. */
const wide = (y: number) => 66 - (18 * (y - 92)) / 98;
const OPEN = 18 / 66;
const f = (n: number) => n.toFixed(2);

/** The near side of the bucket between two heights. */
function near(top: number, bottom: number, inset = 0) {
  const a = wide(top) - inset;
  const b = wide(bottom) - inset;
  return `M${f(120 - a)},${f(top)}L${f(120 - b)},${f(bottom)}A${f(b)},${f(b * OPEN)} 0 0 0 ${f(120 + b)},${f(bottom)}L${f(120 + a)},${f(top)}A${f(a)},${f(a * OPEN)} 0 0 1 ${f(120 - a)},${f(top)}Z`;
}
const WALL = near(92, 190);
const BUCKET = `${WALL}M54,92A66,18 0 0 1 186,92A66,18 0 0 1 54,92Z`;
const MUG = "M-17,-14L-14,13A14,4.4 0 0 0 14,13L17,-14A17,5 0 0 1 -17,-14Z";

/* The water ---------------------------------------------------------------- */

type Place = [x: number, y: number, turn: number];
type Scene = {
  /** 0 is empty, 1 is full. */
  level: number;
  levelSpeed: number;
  tilt: number;
  tiltSpeed: number;
  /** How far down the tap's water has started, and stopped. */
  head: number;
  tail: number;
  time: number;
  mug: Place;
  carried: number;
  scoop: { t: number; from: Place; dry: boolean } | null;
};

/** The mug hangs on the rim by its handle. */
const HOOK: Place = [38, 113, 4];
const FULL: Scene = {
  level: 1,
  levelSpeed: 0,
  tilt: 0,
  tiltSpeed: 0,
  head: 0,
  tail: 0,
  time: 0,
  mug: HOOK,
  carried: 0,
  scoop: null,
};
const height = (level: number) => 184 - 74 * Math.max(0, level);

/** In, out, tip it, and back on the rim. The dip follows the water down. */
const scooping = (water: number): [number, ...Place][] => [
  [0.15, 82, 52, -10],
  [0.29, 106, Math.min(water + 5, 172), -32],
  [0.46, 98, 48, 0],
  [0.6, 42, 58, -6],
  [0.72, 42, 62, -108],
  [0.86, 42, 62, -108],
  [1, ...HOOK],
];
/** Nothing in there: it scrapes along the bottom and comes back empty. */
const SCRAPING: [number, ...Place][] = [
  [0.18, 82, 52, -10],
  [0.36, 100, 172, -34],
  [0.52, 122, 173, -34],
  [0.74, 92, 50, 0],
  [1, ...HOOK],
];

function rest(s: Scene, level: number) {
  Object.assign(s, FULL, { level, head: level < 1 ? 1 : 0 });
  return false;
}

/** False once the bucket is full and everything has settled. */
function pour(s: Scene, level: number, seconds: number) {
  s.time += seconds;
  s.levelSpeed += (420 * (level - s.level) - 26 * s.levelSpeed) * seconds;
  s.level += s.levelSpeed * seconds;
  s.tiltSpeed += (-190 * s.tilt - 5 * s.tiltSpeed) * seconds;
  s.tilt += s.tiltSpeed * seconds;

  if (level < 1) {
    if (s.tail) s.head = s.tail = 0;
    s.head = Math.min(1, s.head + 5 * seconds);
  } else if (s.head) {
    s.tail += 5 * seconds;
    if (s.tail >= s.head) s.head = s.tail = 0;
  }

  if (s.scoop) {
    const { from, dry } = s.scoop;
    const before = s.scoop.t;
    const t = (s.scoop.t += seconds / (dry ? 0.95 : 1.15));
    const steps = dry ? SCRAPING : scooping(height(s.level));
    s.mug = along([[0, ...from], ...steps], Math.min(t, 1));
    if (before < 0.27 && t >= 0.27) {
      s.tiltSpeed += 34;
      s.carried = dry ? 0 : 1;
    }
    if (t > 0.7) s.carried = Math.max(0, s.carried - 7 * seconds);
    if (t >= 1) s.scoop = null;
  }
  return Boolean(
    level < 1 ||
    s.head ||
    s.scoop ||
    Math.abs(s.level - level) > 0.001 ||
    Math.abs(s.tilt) + Math.abs(s.tiltSpeed) > 0.05,
  );
}

/** A smooth line through every step, so the mug never stops to think. */
function along(steps: [number, ...Place][], t: number): Place {
  const i = Math.max(0, steps.findIndex((step) => step[0] >= t) - 1);
  const b = steps[i];
  const c = steps[i + 1] ?? b;
  const a = steps[i - 1] ?? b;
  const d = steps[i + 2] ?? c;
  const u = c === b ? 0 : (t - b[0]) / (c[0] - b[0]);
  return [1, 2, 3].map((n) => {
    const into = ((c[n] - a[n]) * (c[0] - b[0])) / (c[0] - a[0] || 1);
    const outOf = ((d[n] - b[n]) * (c[0] - b[0])) / (d[0] - b[0] || 1);
    return (
      b[n] +
      u *
        (into +
          u *
            (3 * (c[n] - b[n]) -
              2 * into -
              outOf +
              u * (2 * (b[n] - c[n]) + into + outOf)))
    );
  }) as Place;
}

function pose(s: Scene, size: number): Parts {
  const y = height(s.level);
  const r = wide(y) - 4;
  const [x, mugY, turn] = s.mug;
  const inside = x > 66 && mugY > 50;
  const mug = `translate(${f(x)} ${f(mugY)}) rotate(${f(turn)})`;
  const from = 56 + (y - 58) * s.tail;
  const to = 56 + (y - 58) * s.head;
  const stream = s.head ? `M128,${f(from)}V${f(to)}` : "";
  const landed = s.head === 1 && !s.tail;
  const pouring = s.scoop && !s.scoop.dry ? (s.scoop.t - 0.68) / 0.22 : 0;
  const lip = 30;
  const fell = pouring > 0 && pouring < 1.4;
  const ring = (s.time * 1.5) % 1;

  return {
    water: { d: near(y, 188, 4) },
    front: { d: near(y, 188, 4) },
    surface: {
      cx: "120",
      cy: f(y),
      rx: f(r),
      ry: f(r * OPEN),
      transform: `rotate(${f(s.tilt)} 120 ${f(y)})`,
    },
    ripple: {
      cx: "128",
      cy: f(y + 1),
      rx: f(5 + 20 * ring),
      ry: f((5 + 20 * ring) * OPEN),
      opacity: f(landed ? 0.8 * (1 - ring) : 0),
    },
    stream: { d: stream },
    glint: {
      d: [0, 1, 2, 3]
        .map((n) => from + 4 + ((s.time * 190 + n * 24) % 96))
        .filter((at) => at < to - 8)
        .map((at) => `M128,${f(at)}v7`)
        .join(""),
    },
    marks: {
      d: Array.from({ length: size }, (_, i) => {
        const at = height((i + 1) / size);
        const w = wide(at) - 1;
        const on = (a: number) =>
          `${f(120 - w * Math.cos(a))},${f(at + w * OPEN * Math.sin(a))}`;
        return `M${on(0.42)}A${f(w)},${f(w * OPEN)} 0 0 0 ${on(0.8)}`;
      }).join(""),
    },
    "mug-in": { transform: mug, opacity: inside ? "1" : "0" },
    "mug-out": { transform: mug, opacity: inside ? "0" : "1" },
    carried: { opacity: f(s.carried) },
    poured: {
      d: fell
        ? `M${lip},${f(82 + 112 * Math.max(0, pouring - 0.6) ** 2)}V${f(Math.min(196, 82 + 114 * Math.min(1, pouring * 1.6)))}`
        : "",
    },
    puddle: {
      cx: String(lip),
      cy: "197",
      rx: f(20 * Math.min(1, Math.max(0, pouring * 1.4 - 0.6))),
      ry: f(5 * Math.min(1, Math.max(0, pouring * 1.4 - 0.6))),
      opacity: f(pouring > 0 ? Math.max(0, Math.min(0.8, 1.45 - pouring)) : 0),
    },
    handle: open(s),
  };
}

/** Flat on when the tap is running, edge on when it is shut. */
function open(s: Scene) {
  const w = s.head && !s.tail ? 34 : 12;
  return { x: f(169 - w / 2), width: f(w) };
}

export default TokenBucket;
