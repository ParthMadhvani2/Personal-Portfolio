"use client";

import { useEffect, useRef, useState } from "react";
import { Undo2 } from "lucide-react";
import { cn } from "../../lib/cn";

type Props = {
  /** What just happened, e.g. "+1". Null hides the chip. */
  label: string | null;
  /** Changes with every action, so a new one restarts the window. */
  actionKey: number;
  onUndo: () => void;
  onExpire: () => void;
  /** How long undo stays on offer, in ms. */
  duration?: number;
  /** Where keyboard focus goes once the chip is gone. */
  returnFocusTo?: React.RefObject<HTMLElement | null>;
  className?: string;
};

/**
 * Undo that is on offer for a few seconds, instead of a question every time.
 *
 * Hover or focus pauses the window. Someone reaching for undo is exactly the
 * person it should not vanish on, and a timer that ignores them turns a slip
 * into a race. The bar is the timer: one Web Animation drives both, so what
 * you see draining is what will actually expire.
 *
 * On anything shared, undo must send the opposite action rather than restore
 * the old value. Other people have counted since, and their taps are not
 * yours to take back.
 */
export function UndoChip({
  label,
  actionKey,
  onUndo,
  onExpire,
  duration = 5000,
  returnFocusTo,
  className,
}: Props) {
  const bar = useRef<HTMLSpanElement>(null);
  const timer = useRef<Animation | null>(null);
  const expire = useRef(onExpire);
  const [held, setHeld] = useState(false);
  const open = label !== null;

  useEffect(() => {
    expire.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (!open || !bar.current) return;
    const a = bar.current.animate(
      [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }],
      { duration, easing: "linear", fill: "forwards" },
    );
    a.onfinish = () => {
      setHeld(false);
      expire.current();
    };
    timer.current = a;
    return () => a.cancel();
  }, [open, actionKey, duration]);

  useEffect(() => {
    if (!open) return;
    if (held) timer.current?.pause();
    else timer.current?.play();
  }, [held, open, actionKey]);

  if (!open) return null;

  return (
    <button
      type="button"
      onClick={(e) => {
        // detail is 0 for a keyboard press. The chip unmounts, and focus would
        // otherwise fall back to the top of the page.
        if (e.detail === 0) returnFocusTo?.current?.focus();
        setHeld(false);
        onUndo();
      }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
      onBlur={() => setHeld(false)}
      className={cn(
        "relative inline-flex min-h-[36px] items-center gap-1.5 overflow-hidden rounded-md",
        "border border-line bg-surface px-3 text-[13px] font-medium text-fg",
        "transition-[transform,background-color] duration-fast ease-out hover:bg-surface-hover active:scale-[0.97]",
        className,
      )}
    >
      <Undo2 size={14} aria-hidden className="text-muted" />
      Undo {label}
      <span
        ref={bar}
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent"
      />
    </button>
  );
}

export default UndoChip;
