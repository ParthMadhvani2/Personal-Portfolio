"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { paint, useFrame, type Parts } from "./use-frame";
import { useReducedMotion } from "./use-spring";

type Props = {
  /** Everything that goes, first to last, e.g. "212 leads". Keep each short. */
  falls: string[];
  /** Called once the last one is down. */
  onDelete: () => void;
  /** How long the whole row takes to fall, in ms. */
  hold?: number;
  /** The button, e.g. "Hold to delete". */
  children: React.ReactNode;
  className?: string;
};

/**
 * Hold to delete, and watch what goes with it.
 *
 * Deleting one thing often takes others down too, and a dialog says so in a
 * sentence nobody reads. Here each of them is a domino. Its name runs up the
 * side, where you can hardly read it, and as it falls the name turns level. So
 * you read the list in the order it goes, at the speed you are doing it.
 *
 * The hold is the fall. Let go at any point and they stand back up from where
 * they are. A screen reader or a voice command sends a press with no hold in it,
 * so that starts the row falling on its own, and a second one stops it.
 */
export function DominoDelete({
  falls,
  onDelete,
  hold = 2200,
  children,
  className,
}: Props) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const still = useReducedMotion();
  const row = useRef({ down: 0, rising: 0, width: START });
  const held = useRef(false);
  const [falling, setFalling] = useState(false);
  const [gone, setGone] = useState(false);

  // The button counts as in view too, or holding it could do nothing.
  const wake = useFrame(root, (seconds) => {
    const r = row.current;
    if (falling) {
      r.rising = 0;
      r.down += (seconds * 1000) / hold;
    } else if (!gone) {
      // Up fast, but from a standstill, or the last one seems to jump.
      r.rising = Math.min(1.2 + 3.4 * r.down, r.rising + 18 * seconds);
      r.down -= seconds * r.rising;
    }
    r.down = Math.max(0, Math.min(1, r.down));
    r.width = svg.current?.getBoundingClientRect().width || r.width;
    // Without motion they are up or down, and nothing in between.
    paint(
      svg.current,
      pose(falls.length, still ? Math.floor(r.down) : r.down, r.width),
    );
    if (falling && r.down === 1) {
      setFalling(false);
      setGone(true);
      onDelete();
    }
    return falling || (!gone && r.down > 0);
  });
  useEffect(wake, [wake, falling, gone]);

  useEffect(() => {
    if (!svg.current) return;
    const size = new ResizeObserver(wake);
    size.observe(svg.current);
    return () => size.disconnect();
  }, [wake]);

  useEffect(() => {
    if (!gone) return;
    const timer = setTimeout(() => setGone(false), 2200);
    return () => clearTimeout(timer);
  }, [gone]);

  const release = useCallback(() => setFalling(false), []);

  useEffect(() => {
    if (!falling) return;
    const stop = (e: KeyboardEvent) => e.key === "Escape" && release();
    document.addEventListener("keydown", stop);
    return () => document.removeEventListener("keydown", stop);
  }, [falling, release]);

  const [first] = useState(() => pose(falls.length, 0, START));
  const part = (name: string) => ({ "data-part": name, ...first[name] });

  return (
    <div ref={root} className={cn("grid justify-items-center", className)}>
      <svg
        ref={svg}
        aria-hidden
        className="w-full overflow-visible"
        style={{ height: HEIGHT }}
      >
        <defs>
          <radialGradient id={id}>
            <stop offset="0" stopColor="black" stopOpacity="0.3" />
            <stop offset="1" stopColor="black" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Drawn out from the middle, so it needs no width to start with. */}
        <svg x="50%" className="overflow-visible">
          {falls.map((_, i) => (
            <ellipse
              key={i}
              {...part(`floor-${i}`)}
              ry="6"
              fill={`url(#${id})`}
            />
          ))}
          {falls.map((name, i) => (
            <g key={i}>
              <path {...part(`side-${i}`)} className="fill-stone-300" />
              <path {...part(`side-red-${i}`)} className="fill-red-800" />
              <path {...part(`end-${i}`)} fill="white" />
              <path {...part(`back-${i}`)} fill="white" />
              <g {...part(`face-${i}`)}>
                <rect
                  x={-W}
                  y={-H}
                  width={W}
                  height={H}
                  rx="3"
                  className="fill-stone-50"
                />
                <rect
                  {...part(`red-${i}`)}
                  x={-W}
                  y={-H}
                  width={W}
                  height={H}
                  rx="3"
                  className="fill-red-600"
                />
                <text
                  transform={`translate(${-W / 2} ${-9}) rotate(-90)`}
                  dominantBaseline="central"
                  className="fill-stone-900 text-[13px] font-medium"
                >
                  {name}
                </text>
                <text
                  {...part(`white-${i}`)}
                  transform={`translate(${-W / 2} ${-9}) rotate(-90)`}
                  dominantBaseline="central"
                  fill="white"
                  className="text-[13px] font-medium"
                >
                  {name}
                </text>
              </g>
            </g>
          ))}
        </svg>
      </svg>

      <button
        type="button"
        aria-describedby={`${id}-list`}
        onPointerDown={(e) => {
          held.current = isByHand(e) && e.button === 0;
          if (!held.current || gone) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setFalling(true);
        }}
        onPointerUp={() => held.current && release()}
        onPointerCancel={release}
        onKeyDown={(e) => {
          if (e.key !== " " && e.key !== "Enter") return;
          e.preventDefault();
          if (!e.repeat && !gone) setFalling(true);
        }}
        onKeyUp={(e) => {
          if (e.key !== " " && e.key !== "Enter") return;
          e.preventDefault();
          release();
        }}
        onBlur={release}
        onClick={() => {
          // A real press has been held already. This one never was.
          if (!held.current && !gone) setFalling((on) => !on);
          held.current = false;
        }}
        className={cn(
          "mt-5 h-11 touch-none select-none rounded-md border border-line bg-surface px-5 text-[14px] font-medium text-fg",
          "transition-[transform,background-color,color] duration-fast ease-out hover:bg-surface-hover",
          falling && "scale-[0.97] bg-surface-hover",
          gone && "text-muted",
        )}
      >
        {gone ? "Deleted" : children}
      </button>
      <span id={`${id}-list`} className="sr-only">
        This deletes {falls.join(", ")}. Press again to stop.
      </span>
      <span role="status" className="sr-only">
        {gone ? `Deleted ${falls.join(", ")}.` : falling ? "Deleting." : ""}
      </span>
    </div>
  );
}

/**
 * Assistive technology sends either a press with no size, or a mouse press with
 * no button behind it. Some Android phones give a real finger no size too, and
 * there a mistake would delete on a tap, so size does not count on Android.
 */
function isByHand(e: React.PointerEvent) {
  const sized = e.width > 0 || e.height > 0;
  if (!sized && !/android/i.test(navigator.userAgent)) return false;
  return e.pointerType !== "mouse" || e.pressure > 0 || e.detail > 0;
}

/* The row ------------------------------------------------------------------ */

/** Seen edge on: how thick each one is, how tall, and how far back it goes. */
const W = 25;
const H = 108;
const BACK = [9, -7];
const HEIGHT = 128;
const FLOOR = 121;
/** Until the real width is known. */
const START = 384;

const f = (n: number) => n.toFixed(2);
const clamp = (n: number) => Math.max(-1, Math.min(1, n));

/**
 * How far each one leans when the row is `down` of the way over.
 *
 * Only the front one is free. The rest lie on the one ahead, corner to face,
 * and that fixes their angle: h · sin(this − next) = step · cos(next) − w.
 */
function leans(count: number, down: number, step: number) {
  const front = Math.min(count - 1, Math.floor(down * count));
  const through = down * count - front;
  const lean = new Array<number>(count).fill(0);
  lean[front] =
    front === count - 1
      ? (Math.PI / 2) * through ** 1.8
      : Math.asin(clamp((step - W) / H)) * through;
  for (let i = front - 1; i >= 0; i--) {
    const next = lean[i + 1];
    lean[i] = next + Math.asin(clamp((step * Math.cos(next) - W) / H));
  }
  return lean;
}

function pose(count: number, down: number, width: number): Parts {
  const ends = W + H + BACK[0];
  // Room for the last one to lie down, and never so close that they overlap.
  const step = Math.min(64, Math.max(W + 6, (width - ends) / (count - 1)));
  // In the middle while they stand, and still in the middle once they lie.
  const long = step * (count - 1) + ends - H * (1 - down);
  const left = -long / 2;
  const touch = Math.asin(clamp((step - W) / H));
  const parts: Parts = {};

  leans(count, down, step).forEach((lean, i) => {
    const x = left + i * step + W;
    const sin = Math.sin(lean);
    const cos = Math.cos(lean);
    const corner = (across: number, up: number) => [
      x + across * cos + up * sin,
      FLOOR + across * sin - up * cos,
    ];
    const [foot, head] = [corner(-W, 0), corner(-W, H)];
    const [tip, heel] = [corner(0, H), corner(0, 0)];
    const back = (p: number[]) => `${f(p[0] + BACK[0])},${f(p[1] + BACK[1])}`;
    const side = (a: number[], b: number[]) =>
      `M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}L${back(b)}L${back(a)}Z`;
    // Past this lean you stop seeing the front of it and start seeing its back.
    const over = -BACK[1] * sin > BACK[0] * cos;
    const sides = side(head, tip) + (over ? side(foot, head) : side(tip, heel));
    // Red the moment it is hit, so the name is white on red as it turns level.
    const red = Math.max(0, Math.min(1, lean / touch / 0.3));

    parts[`side-${i}`] = { d: sides };
    parts[`side-red-${i}`] = { d: sides, opacity: f(red) };
    // The light is overhead, so each side is as bright as it faces up.
    parts[`end-${i}`] = { d: side(head, tip), opacity: f(0.3 * cos) };
    parts[`back-${i}`] = {
      d: over ? side(foot, head) : "",
      opacity: f(0.3 * sin),
    };
    parts[`face-${i}`] = {
      transform: `translate(${f(x)} ${FLOOR}) rotate(${f((lean * 180) / Math.PI)})`,
    };
    parts[`red-${i}`] = { opacity: f(red) };
    parts[`white-${i}`] = { opacity: f(red) };
    parts[`floor-${i}`] = {
      cx: f(x - W / 2 + (H / 2) * sin),
      cy: String(FLOOR + 1),
      rx: f(24 + 34 * sin),
    };
  });
  return parts;
}

export default DominoDelete;
