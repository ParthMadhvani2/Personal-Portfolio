"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../lib/cn";

type Props = {
  /** The button, e.g. "Hold to delete". Say what it does: this is its name. */
  children: React.ReactNode;
  onConfirm: () => void;
  /** How long the hold must last, in ms. */
  duration?: number;
  /** Destructive styling: red fill instead of accent. */
  destructive?: boolean;
  className?: string;
};

/** "asked" waits for a second press, from someone whose press has no length. */
type State = "idle" | "holding" | "asked" | "done";

/**
 * Hold-to-confirm: a destructive action that needs deliberate intent but no
 * modal.
 *
 * Three details do the work.
 *
 * The fill is a `clip-path: inset()` overlay rather than an animated width, so
 * it composites on the GPU and never reflows the label underneath.
 *
 * The timing is deliberately asymmetric: slow going in (the user is deciding),
 * snappy coming back (the system is responding). A release that unwound as
 * slowly as the press would feel like the button was arguing with you.
 *
 * A screen reader or a voice command presses and lets go in the same instant,
 * so it can never hold. Its press asks instead, and the next one confirms. A
 * quick press from a mouse, a finger or a key still does nothing.
 *
 * Space and Enter can be held too. Escape or moving focus away calls it off.
 */
export function HoldToConfirm({
  children,
  onConfirm,
  duration = 1200,
  destructive = true,
  className,
}: Props) {
  const id = useId();
  const [state, setState] = useState<State>("idle");
  const byHand = useRef(false);

  const callOff = () => setState((s) => (s === "done" ? s : "idle"));
  const release = () => setState((s) => (s === "holding" ? "idle" : s));
  const begin = () => setState((s) => (s === "idle" ? "holding" : s));
  const confirm = () => {
    setState("done");
    onConfirm();
  };
  // The latest one, so a parent that renders mid-hold does not restart it.
  const held = useRef(confirm);
  useEffect(() => {
    held.current = confirm;
  });

  // Every state but idle ends by itself.
  useEffect(() => {
    if (state === "idle") return;
    const end = () => {
      if (state !== "holding") return setState("idle");
      byHand.current = true;
      held.current();
    };
    const lasts = { holding: duration, asked: 10000, done: 1400 }[state];
    const timer = setTimeout(end, lasts);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && callOff();
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
    };
  }, [state, duration]);

  return (
    <>
      <button
        type="button"
        aria-describedby={`${id}-how`}
        onPointerDown={(e) => {
          byHand.current = isByHand(e);
          if (e.button !== 0) return;
          if (byHand.current) e.currentTarget.setPointerCapture(e.pointerId);
          begin();
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={(e) => {
          if (e.key !== " " && e.key !== "Enter") return;
          e.preventDefault();
          if (e.repeat) return;
          if (state === "asked") confirm();
          else begin();
        }}
        onKeyUp={(e) => {
          if (e.key !== " " && e.key !== "Enter") return;
          e.preventDefault();
          release();
        }}
        onBlur={callOff}
        onClick={(e) => {
          if (state === "asked") confirm();
          else if (state !== "done" && !(byHand.current && e.detail))
            setState("asked");
          byHand.current = false;
        }}
        className={cn(
          "relative isolate select-none overflow-hidden rounded-md border bg-surface px-3.5 py-2",
          "text-[13px] font-medium",
          "transition-[transform,border-color,color] duration-fast ease-out",
          "active:scale-[0.98] touch-none",
          state === "done"
            ? "border-live/50 text-live"
            : destructive
              ? "border-line text-muted hover:border-red-500/40 hover:text-fg"
              : "border-line text-muted hover:border-accent/40 hover:text-fg",
          className,
        )}
      >
        {/* Fill layer. Slow in, fast out. The whole feel lives in these two
            transition declarations. */}
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 -z-10",
            destructive ? "bg-red-500/20" : "bg-accent-soft",
          )}
          style={{
            clipPath:
              state === "holding" || state === "asked"
                ? "inset(0 0 0 0)"
                : "inset(0 100% 0 0)",
            transition:
              state === "holding"
                ? `clip-path ${duration}ms linear`
                : "clip-path 200ms var(--ease-out)",
          }}
        />
        <span className="relative">
          {state === "done"
            ? "confirmed"
            : state === "asked"
              ? "press again"
              : children}
        </span>
      </button>
      <span id={`${id}-how`} className="sr-only">
        Hold it down, or press twice with a screen reader or voice control.
      </span>
      <span role="status" className="sr-only">
        {state === "done"
          ? "Confirmed."
          : state === "asked"
            ? "Press again to confirm."
            : ""}
      </span>
    </>
  );
}

/**
 * Assistive technology sends either a press with no size, or a mouse press with
 * no button behind it. Pressure alone is not enough: in Safari it is always 0.
 */
function isByHand(e: React.PointerEvent) {
  if (!e.width && !e.height) return false;
  return e.pointerType !== "mouse" || e.pressure > 0 || e.detail > 0;
}

export default HoldToConfirm;
