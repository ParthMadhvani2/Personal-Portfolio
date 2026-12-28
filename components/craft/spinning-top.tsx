"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { paint, useFrame, type Parts } from "./use-frame";
import { useReducedMotion } from "./use-spring";

type Props = {
  /** Change it whenever something arrives: rows, bytes, an id. Each change is a push. */
  beat: number;
  /** How long nothing may arrive before it falls over, in ms. */
  patience?: number;
  /** Start the request again. Offered once it has fallen. */
  onRetry: () => void;
  /** What is loading, or how far it has got. */
  children: React.ReactNode;
  className?: string;
};

/**
 * A spinner that falls over when the work stops.
 *
 * An ordinary spinner turns at one speed whether the server is busy or gone,
 * so it tells you nothing you did not know. This one is a lattu, the wooden top
 * you throw with a string, and only data keeps it up: everything that arrives
 * gives it a push. Go quiet and it slows until you can see the paint, starts to
 * wobble, and falls. By then you know the request is dead.
 *
 * It is a solid turned on a lathe, so a frame is a stack of ellipses joined at
 * their tangents. That is what lets it lean towards you as well as sideways.
 */
export function SpinningTop({
  beat,
  patience = 5000,
  onRetry,
  children,
  className,
}: Props) {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  const top = useRef({ ...UPRIGHT });
  const pushed = useRef(0);
  const still = useReducedMotion();
  const [retries, setRetries] = useState(0);
  const [state, setState] = useState<"up" | "slow" | "down">("up");

  // Timers, not frames: it has to be right about the request off screen too.
  useEffect(() => {
    pushed.current = performance.now();
    setState("up");
    const slow = setTimeout(() => setState("slow"), patience * 0.45);
    const down = setTimeout(() => setState("down"), patience);
    return () => {
      clearTimeout(slow);
      clearTimeout(down);
    };
  }, [beat, retries, patience]);

  const wake = useFrame(svg, (seconds, now) => {
    const t = top.current;
    let moving = false;
    if (still) {
      const lean = { up: UPRIGHT.lean, slow: 0.3, down: LYING }[state];
      Object.assign(t, UPRIGHT, { lean, turn: REST, spin: 0 });
    } else if (state === "down") {
      moving = fall(t, seconds);
    } else {
      spin(t, seconds, Math.min(1, (now - pushed.current) / patience));
      moving = true;
    }
    paint(svg.current, pose(t));
    return moving;
  });
  useEffect(wake, [wake, state, still]);

  const again = () => {
    top.current.liftSpeed = 150;
    setRetries((n) => n + 1);
    onRetry();
  };
  const part = (name: string) => ({ "data-part": name, ...FIRST[name] });

  return (
    <div className={cn("grid justify-items-center", className)}>
      <svg
        ref={svg}
        viewBox="0 18 200 160"
        aria-hidden
        onClick={state === "down" ? again : undefined}
        className={cn(
          "w-[230px] max-w-full overflow-visible",
          state === "down" && "cursor-pointer",
        )}
      >
        <defs>
          <linearGradient id={id}>
            <stop offset="0" stopColor="black" stopOpacity="0.36" />
            <stop offset="0.2" stopColor="black" stopOpacity="0" />
            <stop offset="0.21" stopColor="white" stopOpacity="0" />
            <stop offset="0.3" stopColor="white" stopOpacity="0.38" />
            <stop offset="0.42" stopColor="white" stopOpacity="0" />
            <stop offset="0.43" stopColor="black" stopOpacity="0" />
            <stop offset="1" stopColor="black" stopOpacity="0.46" />
          </linearGradient>
          <radialGradient id={`${id}-floor`}>
            <stop offset="0" stopColor="black" stopOpacity="0.36" />
            <stop offset="0.6" stopColor="black" stopOpacity="0.14" />
            <stop offset="1" stopColor="black" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse {...part("floor")} fill={`url(#${id}-floor)`} />
        <g {...part("body")}>
          {BANDS.map((band, i) => (
            <g key={i}>
              <path {...part(`band-${i}`)} className={band.fill} />
              {band.rings === CONE ? (
                <path
                  {...part("grooves")}
                  fill="none"
                  className="stroke-amber-950/60"
                />
              ) : null}
              {band.rings === PAINTED ? (
                <>
                  <path {...part("tint")} className="fill-red-600" />
                  <path {...part("strokes")} className="fill-red-600" />
                </>
              ) : null}
              <path {...part(`shade-${i}`)} fill={`url(#${id})`} />
            </g>
          ))}
        </g>
      </svg>

      <p className="text-[14px] tabular-nums text-fg">{children}</p>
      <div className="grid h-11 place-items-center">
        <p role="status" className="text-[13px] text-muted">
          {state === "slow" ? "Nothing new for a moment" : null}
          {state === "down" ? (
            <span className="sr-only">
              Stopped. Nothing came for {Math.round(patience / 1000)} seconds.
            </span>
          ) : null}
        </p>
        {state === "down" ? (
          <button
            type="button"
            onClick={again}
            className="h-11 rounded-md px-3 text-[13px] font-medium text-fg underline decoration-line-strong underline-offset-4 transition-transform duration-fast ease-out active:scale-[0.97]"
          >
            Spin it again
          </button>
        ) : null}
      </div>
    </div>
  );
}

/* The wood ---------------------------------------------------------------- */

type Ring = [height: number, radius: number];

/** The outline from the nail to the crown. Height is up from the tip. */
const WOOD = smooth([
  [12, 4.5],
  [24, 17.5],
  [40, 35],
  [62, 49.5],
  [79, 45],
  [90, 29],
  [95.5, 7],
]);
const NAIL: Ring[] = [
  [0, 0.8],
  [13, 2.6],
];
const KNOB = smooth([
  [95.5, 6],
  [100, 5.4],
  [106, 8.8],
  [112, 1.5],
]);
const CONE = WOOD.slice(0, 11);
const PAINTED = WOOD.slice(15, 21);
const BANDS = [
  { fill: "fill-zinc-400", rings: NAIL },
  { fill: "fill-amber-700", rings: CONE },
  { fill: "fill-red-600", rings: WOOD.slice(10, 16) },
  { fill: "fill-amber-300", rings: PAINTED },
  { fill: "fill-red-600", rings: WOOD.slice(20) },
  { fill: "fill-amber-300", rings: KNOB },
];
const STROKES = 9;

/** Four steps between each pair of points, so the outline has no corners. */
function smooth(points: Ring[]): Ring[] {
  const between = points.slice(1).flatMap((c, i) => {
    const b = points[i];
    const a = points[i - 1] ?? b;
    const d = points[i + 2] ?? c;
    const at = (n: 0 | 1, t: number) =>
      b[n] +
      (t / 2) *
        (c[n] -
          a[n] +
          t *
            (2 * a[n] -
              5 * b[n] +
              4 * c[n] -
              d[n] +
              t * (3 * (b[n] - c[n]) + d[n] - a[n])));
    return [0.25, 0.5, 0.75, 1].map((t): Ring => [at(0, t), at(1, t)]);
  });
  return [points[0], ...between];
}

/* The motion -------------------------------------------------------------- */

/** Angles are in radians. `lean` is off upright, `turn` is which way it leans. */
const UPRIGHT = {
  lean: 0.045,
  leanSpeed: 0,
  turn: 0.3,
  turnSpeed: 1.5,
  angle: 0,
  spin: 26,
  lift: 0,
  liftSpeed: 0,
  fallen: false,
};
type Top = typeof UPRIGHT;

/** On its side it rests on the nail and the shoulder, and can go no lower. */
const LYING = 0.87;
/** It ends up to the right, and a little towards you. */
const REST = 0.32;

/** The quieter it gets, the slower it spins and the wider it wobbles. */
function spin(t: Top, seconds: number, quiet: number) {
  t.fallen = false;
  const lean = UPRIGHT.lean + 0.37 * quiet ** 2;
  t.leanSpeed += (70 * (lean - t.lean) - 15 * t.leanSpeed) * seconds;
  t.lean += t.leanSpeed * seconds;
  t.turnSpeed = UPRIGHT.turnSpeed + 4.2 * quiet;
  t.turn = (t.turn + t.turnSpeed * seconds) % (2 * Math.PI);

  const speed = 3.5 + 22.5 * (1 - quiet) ** 1.2;
  t.spin += (speed - t.spin) * Math.min(1, seconds * (speed > t.spin ? 9 : 4));
  t.angle += t.spin * seconds;

  t.liftSpeed -= 900 * seconds;
  t.lift = Math.max(0, t.lift + t.liftSpeed * seconds);
  if (!t.lift) t.liftSpeed = 0;
}

/** Over it goes, then a roll or two on its side. False once it lies still. */
function fall(t: Top, seconds: number) {
  if (!t.fallen) {
    // One last wobble, until it leans the way it is going to fall.
    t.turn = (t.turn + t.turnSpeed * seconds) % (2 * Math.PI);
    t.angle += t.spin * seconds;
    t.fallen = t.turn < 0.9;
    return true;
  }
  t.leanSpeed += 15 * Math.sin(t.lean) * seconds;
  t.lean += t.leanSpeed * seconds;
  if (t.lean > LYING) {
    t.lean = LYING;
    t.leanSpeed *= -0.3;
    if (t.leanSpeed > -0.15) t.leanSpeed = 0;
  }
  const down = t.lean === LYING;
  t.turnSpeed += (26 * (REST - t.turn) - 3.1 * t.turnSpeed) * seconds;
  t.turn += t.turnSpeed * seconds;
  // Lying down it rolls without slipping, so the paint has to turn with it.
  t.spin = down ? -1.3 * t.turnSpeed : t.spin * (1 - 2 * seconds);
  t.angle += t.spin * seconds;
  return (
    !down ||
    Math.abs(t.leanSpeed) + Math.abs(t.turnSpeed) > 0.01 ||
    Math.abs(t.turn - REST) > 0.005
  );
}

/* The picture ------------------------------------------------------------- */

/** You look down at it by this much. */
const PITCH = 0.44;
const FLOOR = 146;
const f = (n: number) => n.toFixed(2);

/** Every attribute that changes, by part. */
function pose(t: Top): Parts {
  const out = Math.sin(t.lean);
  const right = out * Math.cos(t.turn);
  const near = out * Math.sin(t.turn);
  const up = Math.cos(t.lean) * Math.cos(PITCH) - near * Math.sin(PITCH);
  // How long the axis looks from here, and how open each ring looks.
  const long = Math.hypot(right, up);
  const open = Math.cos(t.lean) * Math.sin(PITCH) + near * Math.cos(PITCH);
  // The nail slips back as the weight goes over.
  const x = 100 - 30 * Math.max(0, (t.lean - 0.42) / (LYING - 0.42));

  const on = ([height, radius]: Ring, angle: number) =>
    `${f(radius * Math.cos(angle))},${f(radius * open * Math.sin(angle) - height * long)}`;
  /** Where a slope turns out of sight, measured from its widest point. */
  const edge = ([h1, r1]: Ring, [h2, r2]: Ring) =>
    Math.asin(
      Math.max(-1, Math.min(1, (((r2 - r1) / (h2 - h1)) * open) / long)),
    );

  const parts: Parts = {
    body: {
      transform: `translate(${f(x)} ${f(FLOOR - t.lift)}) rotate(${f((Math.atan2(right, up) * 180) / Math.PI)})`,
    },
    floor: {
      cx: f(x + 62 * right),
      cy: f(FLOOR + 62 * near * Math.sin(PITCH)),
      rx: f(47 + 13 * out),
      ry: f(20 + 5 * out),
      opacity: f(1 - t.lift / 40),
    },
  };

  BANDS.forEach(({ rings }, i) => {
    const d = rings
      .slice(1)
      .map((ring, n) => joined(rings[n], ring, long, open))
      .join("");
    parts[`band-${i}`] = { d };
    parts[`shade-${i}`] = { d };
  });

  // Turned grooves, where the string sits.
  const cone = edge(CONE[0], CONE[8]);
  parts.grooves = {
    d: CONE.slice(1, 9)
      .map(
        (ring) =>
          `M${on(ring, Math.PI - cone)}A${f(ring[1])},${f(ring[1] * open)} 0 0 0 ${on(ring, cone)}`,
      )
      .join(""),
  };

  const low = PAINTED[1];
  const high = PAINTED[4];
  const from = edge(low, high);
  const seen = (angle: number) =>
    Math.min(Math.PI - from, Math.max(from, angle));
  const strokes = Array.from({ length: STROKES }, (_, n) => {
    const turn = (t.angle + (n * 2 * Math.PI) / STROKES) % (2 * Math.PI);
    // Start behind the left edge, so a stroke comes round instead of popping in.
    const angle = turn > Math.PI + 1 ? turn - 2 * Math.PI : turn;
    const [a, b, c, d] = [-0.17, 0.17, 0.39, 0.05].map((n) => seen(angle + n));
    return `M${on(low, a)}L${on(low, (a + b) / 2)}L${on(low, b)}L${on(high, c)}L${on(high, (c + d) / 2)}L${on(high, d)}Z`;
  });
  // Too fast to follow, paint is a tint. Slow enough, and it is a pattern.
  const sharp = Math.min(1, Math.max(0.1, (21 - Math.abs(t.spin)) / 13));
  parts.strokes = { d: strokes.join(""), opacity: f(sharp) };
  parts.tint = {
    d: joined(low, high, long, open),
    opacity: f(0.42 * (1 - sharp)),
  };
  return parts;
}

/** The outline of the wood between two rings: both ellipses and their tangents. */
function joined([h1, r1]: Ring, [h2, r2]: Ring, long: number, open: number) {
  const sin = ((r1 - r2) * open) / ((h2 - h1) * long);
  const arc = (r: number, large: boolean) =>
    `A${f(r)},${f(r * open)} 0 ${large ? 1 : 0} 1 `;
  if (Math.abs(sin) >= 1) {
    // One ring hides the other.
    const [h, r] = sin > 0 ? [h1, r1] : [h2, r2];
    const y = f(-h * long);
    return `M${f(-r)},${y}${arc(r, false)}${f(r)},${y}${arc(r, false)}${f(-r)},${y}Z`;
  }
  const cos = Math.sqrt(1 - sin * sin);
  const at = (h: number, r: number) =>
    `${f(r * cos)},${f(-h * long - Math.abs(r) * open * sin)}`;
  return `M${at(h1, -r1)}L${at(h2, -r2)}${arc(r2, sin < 0)}${at(h2, r2)}L${at(h1, r1)}${arc(r1, sin > 0)}${at(h1, -r1)}Z`;
}

/** Drawn on the server too, so it is there before any script runs. */
const FIRST = pose(UPRIGHT);

export default SpinningTop;
