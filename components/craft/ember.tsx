"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { paint, useFrame, type Parts } from "./use-frame";
import { useReducedMotion } from "./use-spring";

type Props = {
  /** How long it has been, in whatever unit you count. */
  age: number;
  /** The age at which it is out. */
  cold: number;
  /** The same thing in words, e.g. "Last reply 6 days ago". */
  label: string;
  className?: string;
};

/**
 * How long it has been, as something you can feel.
 *
 * "Last reply 11 days ago" has to be read and then judged, on every row. A coal
 * does the judging. It glows while a conversation is fresh, dulls to its cracks,
 * then greys over with ash, so the ones worth saving stand out of a long list.
 * Give it a smaller age and it catches again, as if somebody blew on it.
 *
 * There is no picture here. The rock is noise lit from one side, the fire is the
 * same noise read as a temperature, and cooling moves the point where one turns
 * into the other. So the glow creeps back along the cracks instead of fading.
 *
 * Keep the words beside it. Colour is quick to see, but it is not a date.
 */
export function Ember({ age, cold, label, className }: Props) {
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const still = useReducedMotion();
  // Not a straight line: the last of the glow is the part you want to notice.
  const heat = Math.max(0, Math.min(1, 1 - age / cold)) ** 0.7;
  const coal = useRef<Coal>({
    heat,
    drawn: heat,
    speed: 0,
    breath: 9,
    time: 0,
  });
  const before = useRef(age);

  const wake = useFrame(root, (seconds) => {
    const c = coal.current;
    c.time += seconds;
    c.breath += seconds;
    if (still) {
      c.heat = heat;
    } else {
      // Going cold is slow. Catching again is not.
      const pull = heat > c.heat ? 26 : 12;
      c.speed += (pull * (heat - c.heat) - 8 * c.speed) * seconds;
      c.heat += c.speed * seconds;
      if (Math.abs(heat - c.heat) < 0.002) c.heat = heat;
    }
    // The rock is costly to draw, so only when you could see the difference.
    if (Math.abs(c.heat - c.drawn) > 0.005) {
      c.drawn = c.heat;
      paint(root.current, rock(c.heat));
    }
    paint(root.current, air(c));
    return !still && (c.heat > 0.02 || c.heat !== heat || c.breath < 2);
  });
  useEffect(() => {
    if (age < before.current) coal.current.breath = 0;
    before.current = age;
    wake();
  }, [age, wake, still]);

  const [first] = useState(() => ({ ...rock(heat), ...air(coal.current) }));
  const part = (name: string) => ({ "data-part": name, ...first[name] });

  return (
    <span
      ref={root}
      className={cn("relative inline-block w-[190px] max-w-full", className)}
    >
      <svg viewBox="0 0 120 100" aria-hidden className={LAYER}>
        <defs>
          <radialGradient id={`${id}-halo`} className="text-orange-500">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.8" />
            <stop offset="0.5" stopColor="currentColor" stopOpacity="0.28" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-floor`}>
            <stop offset="0" stopColor="black" stopOpacity="0.44" />
            <stop offset="0.7" stopColor="black" stopOpacity="0.14" />
            <stop offset="1" stopColor="black" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="62" cy="80" rx="56" ry="11" fill={`url(#${id}-floor)`} />
        <ellipse {...part("halo")} cx="60" cy="50" fill={`url(#${id}-halo)`} />
      </svg>

      {/* On its own layer, or every breath of the glow would redraw the rock. */}
      <svg
        viewBox="0 0 120 100"
        role="img"
        aria-label={label}
        className="relative block w-full overflow-visible will-change-transform"
      >
        <filter
          id={id}
          x="-15%"
          y="-15%"
          width="130%"
          height="130%"
          colorInterpolationFilters="sRGB"
        >
          {/* A rough lump: noise pushes the edge about, then lights the face. */}
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.04 0.055"
            numOctaves="5"
            seed="5"
            result="grain"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="grain"
            scale="13"
            xChannelSelector="R"
            yChannelSelector="G"
            result="lump"
          />
          <feGaussianBlur in="lump" stdDeviation="9" result="dome" />
          <feComposite
            in="dome"
            in2="grain"
            operator="arithmetic"
            k1="0.62"
            k2="0.36"
            k3="0"
            k4="0"
            result="height"
          />
          <feDiffuseLighting
            in="height"
            surfaceScale="22"
            diffuseConstant="1.25"
            lightingColor="white"
            result="light"
          >
            <feDistantLight azimuth="236" elevation="42" />
          </feDiffuseLighting>
          <feBlend in="light" in2="lump" mode="multiply" result="rock" />

          {/* Ash is finer, and it settles where the light does: on top. */}
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.1 0.15"
            numOctaves="4"
            seed="21"
            result="fine"
          />
          <feComposite
            in="fine"
            in2="light"
            operator="arithmetic"
            k1="0"
            k2="0.7"
            k3="0.34"
            k4="0"
            result="settled"
          />
          <feColorMatrix {...part("ash")} in="settled" result="powder" />
          <feComposite
            in="light"
            in2="powder"
            operator="arithmetic"
            k1="0.5"
            k2="0"
            k3="0.46"
            k4="0"
            result="soft"
          />
          <feComposite in="soft" in2="powder" operator="in" result="ash" />

          {/* Veins of noise read as a temperature. Hollows are a little cooler. */}
          <feTurbulence
            type="turbulence"
            baseFrequency="0.026 0.034"
            numOctaves="3"
            seed="14"
            result="noise"
          />
          <feColorMatrix
            in="noise"
            values="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 1"
            result="veins"
          />
          <feComposite
            {...part("cooling")}
            in="veins"
            in2="light"
            operator="arithmetic"
            k3="-0.34"
          />
          <feComponentTransfer result="fire">
            <feFuncR type="table" tableValues="1 1 0.98 0.86 0.55 0.25" />
            <feFuncG type="table" tableValues="0.93 0.74 0.42 0.17 0.07 0.03" />
            <feFuncB type="table" tableValues="0.5 0.2 0.06 0.05 0.04 0.03" />
          </feComponentTransfer>
          <feColorMatrix {...part("reach")} in="noise" result="where" />
          <feComposite in="fire" in2="where" operator="in" result="glow" />

          <feMerge result="coal">
            <feMergeNode in="rock" />
            <feMergeNode in="ash" />
            <feMergeNode in="glow" />
          </feMerge>
          {/* Pushing pixels about leaves a hard edge. This takes the steps off. */}
          <feGaussianBlur in="lump" stdDeviation="0.4" result="edge" />
          <feComposite in="coal" in2="lump" operator="in" result="cut" />
          <feComposite in="cut" in2="edge" operator="in" />
        </filter>
        <path
          d="M14,58C13,47 17,35 27,29C35,19 50,13 65,14C80,13 95,20 102,33C110,43 110,57 103,66C97,76 84,81 70,81C56,84 38,82 28,75C19,72 14,66 14,58Z"
          filter={`url(#${id})`}
          className="fill-stone-600"
        />
      </svg>

      <svg viewBox="0 0 120 100" aria-hidden className={LAYER}>
        {FLAKES.map((_, i) => (
          <circle
            key={i}
            {...part(`flake-${i}`)}
            className={i % 3 ? "fill-stone-400" : "fill-orange-500"}
          />
        ))}
      </svg>
    </span>
  );
}

const LAYER =
  "pointer-events-none absolute inset-0 h-full w-full overflow-visible";

type Coal = {
  /** 1 has just been lit, 0 is out. */
  heat: number;
  /** The heat the rock was last drawn at. */
  drawn: number;
  speed: number;
  /** Seconds since somebody blew on it. */
  breath: number;
  time: number;
};

const f = (n: number) => n.toFixed(3);
const mix = (from: number, to: number, t: number) => from + (to - from) * t;
/** 0 below `from`, 1 above `to`, and no corners between. */
const ease = (n: number, from: number, to: number) => {
  const t = Math.max(0, Math.min(1, (n - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
/** Keeps the noise on one side of a line, as an alpha. */
const cut = (steep: number, at: number) =>
  `0 0 0 0 0.79 0 0 0 0 0.77 0 0 0 0 0.75 ${f(steep)} 0 0 0 ${f(-steep * at)}`;

/** Where the fire stops and the ash begins, for a given heat. */
function rock(heat: number): Parts {
  return {
    cooling: {
      k1: "0",
      k2: f(mix(5.5, 1.5, ease(heat, 0, 1))),
      k4: f(mix(0.62, 0.17, ease(heat, 0, 0.95))),
    },
    reach: {
      values: cut(
        -6,
        mix(-0.04, 0.62, 0.55 * ease(heat, 0.02, 1) + 0.45 * heat),
      ),
    },
    ash: { values: cut(5, mix(0.95, 0.36, ease(1 - heat, 0.2, 1))) },
  };
}

/** Ash and sparks, each with its own way of leaving. */
const FLAKES = Array.from({ length: 15 }, (_, i) => {
  const some = (n: number) => Math.abs(Math.sin(i * 12.9898 + n * 78.233)) % 1;
  return {
    x: 30 + 56 * some(1),
    y: 20 + 26 * some(2),
    right: 36 + 60 * some(3),
    up: 12 + 44 * some(4),
    size: 0.7 + 1.5 * some(5),
    after: 0.3 * some(6),
  };
});

/** Everything round the rock that moves on its own. */
function air({ heat, breath, time }: Coal): Parts {
  // Two slow waves that never line up, so the breathing never repeats.
  const breathing = 0.07 * Math.sin(time * 1.9) + 0.05 * Math.sin(time * 4.7);
  const flare = 0.5 * Math.max(0, 1 - breath / 0.9);
  const glow = Math.min(1.3, heat * (1 + breathing + flare));
  const parts: Parts = {
    halo: {
      rx: f(64 + 16 * glow),
      ry: f(48 + 12 * glow),
      opacity: f(ease(glow, 0.12, 1.1)),
    },
  };
  FLAKES.forEach((flake, i) => {
    const t = (breath - flake.after) / 1.1;
    const gone = t <= 0 || t >= 1;
    parts[`flake-${i}`] = {
      cx: f(gone ? flake.x : flake.x + flake.right * t ** 0.7),
      cy: f(
        gone ? flake.y : flake.y - flake.up * t - 5 * Math.sin(t * 9 + i) * t,
      ),
      r: f(gone ? 0 : flake.size * (1 - 0.6 * t)),
      opacity: f(gone ? 0 : Math.min(1, 3 * (1 - t))),
    };
  });
  return parts;
}

export default Ember;
