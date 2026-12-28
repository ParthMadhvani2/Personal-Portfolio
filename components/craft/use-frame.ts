"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Calls `step` once a frame with the seconds since the last one.
 *
 * For motion that answers to live data, where the next push can come at any
 * moment and has to be met from wherever the thing is now. It costs nothing
 * when it has nothing to say: it stops off screen, and it stops when `step`
 * returns false. Call the function it returns to start it again.
 */
export function useFrame(
  ref: React.RefObject<Element | null>,
  step: (seconds: number, now: number) => boolean | void,
) {
  const latest = useRef(step);
  const start = useRef(() => {});

  useEffect(() => {
    latest.current = step;
  });

  useEffect(() => {
    if (!ref.current) return;
    let frame = 0;
    let last = 0;
    let seen = false;

    const tick = (now: number) => {
      // A dropped frame must not become one big jump.
      const seconds = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      frame = 0;
      if (latest.current(seconds, now) !== false) start.current();
    };
    start.current = () => {
      if (frame || !seen) return;
      if (!last) last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      last = 0;
      start.current();
    });
    io.observe(ref.current);
    return () => {
      seen = false;
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ref]);

  return useCallback(() => start.current(), []);
}

/** Attributes to write, by the `data-part` they belong to. */
export type Parts = Record<string, Record<string, string>>;

/** Writes one frame straight to the page. React only hears about real changes. */
export function paint(root: Element | null, parts: Parts) {
  for (const [part, attributes] of Object.entries(parts)) {
    const el = root?.querySelector(`[data-part="${part}"]`);
    for (const [name, value] of Object.entries(attributes)) {
      el?.setAttribute(name, value);
    }
  }
}
