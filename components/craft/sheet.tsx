"use client";

import { useCallback, useEffect, useRef } from "react";
import { cn } from "../../lib/cn";
import { project, rubberband, useReducedMotion, useSpring } from "./use-spring";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Someone caught it on its way down and let it come back up. Without this a
   *  caught sheet still follows the finger, and then it closes. */
  onOpen?: () => void;
  children: React.ReactNode;
  title: string;
  className?: string;
};

const CLOSE_VELOCITY = 350; // px/s. A flick this fast dismisses regardless of distance
const CLOSE_FRACTION = 0.45; // or drag past this share of the sheet's height
const STOPS =
  "a[href], button, input, select, textarea, summary, [contenteditable], [tabindex]";

/**
 * A bottom sheet you can throw.
 *
 * This is the piece where a CSS transition genuinely cannot get you there, and
 * the reasons are worth naming:
 *
 * **1:1 tracking with the grab offset.** The sheet stays glued to the finger
 * from wherever you grabbed it. Snapping to a fixed point on press breaks the
 * illusion in the first frame.
 *
 * **Momentum projection.** On release it does not snap to whichever end is
 * closer. It asks where the sheet *would* come to rest given the release
 * velocity, using Apple's exponential-decay projection rather than the textbook v²/2a, and
 * commits to the outcome nearest that. A short fast flick dismisses; a long
 * slow drag that stops halfway springs back.
 *
 * **Velocity handoff.** The spring starts at the exact velocity the finger left
 * at, so there is no seam between dragging and animating.
 *
 * **Rubber-banding.** Dragging up past the top meets progressive resistance
 * instead of a wall. A hard stop reads as frozen.
 *
 * **Interruptible.** Grab a sheet that is already animating closed and it
 * follows your finger again from wherever it currently is, because the spring
 * animates from the on-screen value rather than a logical target. Let go near
 * the top and `onOpen` says it is open after all. The page around it is free to
 * press from the moment it starts to close.
 *
 * **Measured in its own height.** 0 is open and 1 is closed, never pixels. A
 * phone turned upright wraps the text onto more lines, and a closed position
 * kept in pixels would leave the top of the taller sheet in view.
 *
 * **Focus goes in with it.** Opening moves focus to the sheet, so a screen
 * reader says it is there. Tab stays inside, and closing puts focus back.
 * Safari does not focus a button you click, so have the one that opens this
 * call `focus()` on itself first, or there is nowhere to go back to.
 *
 * Note: the whole panel is the drag surface, which is right for short sheets
 * and wrong for scrollable ones. If you put a scroll region inside, move the
 * pointer handlers onto the grab handle and only allow the drag to start when
 * the region is already at scrollTop 0.
 */
export function Sheet({
  open,
  onClose,
  onOpen,
  children,
  title,
  className,
}: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const drag = useRef({
    active: false,
    pointerId: -1,
    startPointerY: 0,
    start: 0,
    history: [] as { y: number; t: number }[],
  });

  const paint = useCallback((at: number) => {
    const el = panel.current;
    if (!el) return;
    el.style.transform = `translate3d(0, ${at * 100}%, 0)`;
    // Out of sight is out of reach too, or Tab would walk through it.
    el.style.visibility = at < 1 ? "visible" : "hidden";
    // Scrim opacity tracks the sheet, so the background dims continuously
    // during the drag instead of only at the end.
    scrim.current?.style.setProperty("opacity", String(Math.max(0, 1 - at)));
  }, []);

  const { value, set, jump, stop } = useSpring(
    1,
    { bounce: 0, duration: 0.38, restDelta: 0.0001 },
    paint,
  );

  // Open / close. Bounce stays at 0 here: nothing the user did carried
  // momentum, so overshoot would be decoration pretending to be physics.
  const mounted = useRef(false);
  useEffect(() => {
    const to = open ? 0 : 1;
    if (reduced || !mounted.current) {
      mounted.current = true;
      jump(to);
      return;
    }
    // Thrown past the bottom, it comes back from the edge, not from below it.
    if (open && value.current > 1) jump(1);
    // Now, not on the first frame, so a caller can move focus straight into it.
    if (open) panel.current?.style.setProperty("visibility", "visible");
    set(to);
  }, [open, reduced, value, set, jump]);

  // Escape, and a scroll lock that does not reflow the page.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  // Apart from the effect above, which runs again for every new `onClose` and
  // would throw focus back out while the sheet is still open.
  useEffect(() => {
    const el = panel.current;
    if (!open || !el) return;
    const from = document.activeElement;
    if (!el.contains(from)) el.focus({ preventScroll: true });

    const onTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || e.defaultPrevented) return;
      const at = document.activeElement;
      const lost = !at || at === document.body;
      // Something opened on top of the sheet looks after its own focus.
      if (!lost && !el.contains(at)) return;
      const stops = Array.from(el.querySelectorAll<HTMLElement>(STOPS)).filter(
        (n) =>
          n.tabIndex >= 0 &&
          !n.matches(":disabled") &&
          n.getClientRects().length,
      );
      const [first, last] = [stops[0] ?? el, stops[stops.length - 1] ?? el];
      const leaving = e.shiftKey ? at === first || at === el : at === last;
      if (!lost && !leaving) return;
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    };
    document.addEventListener("keydown", onTab);
    return () => {
      document.removeEventListener("keydown", onTab);
      const at = document.activeElement;
      const ours = !at || at === document.body || el.contains(at);
      if (ours && from instanceof HTMLElement)
        from.focus({ preventScroll: true });
    };
  }, [open]);

  function onPointerDown(e: React.PointerEvent) {
    if (drag.current.active) return; // ignore a second finger mid-drag
    const el = panel.current;
    if (!el) return;
    // The capture below takes the click with it, so what a mouse presses inside
    // the sheet is left to do its job. A finger can drag from anywhere.
    const on = (e.target as Element).closest(`${STOPS}, label`);
    if (e.pointerType !== "touch" && on && on !== el && el.contains(on)) return;
    // Capture so tracking survives the pointer leaving the sheet's bounds.
    // Throws NotFoundError if the pointer is no longer active, which happens
    // with synthetic events and with a pointer cancelled by the OS between the
    // event firing and this handler running. A throw here would kill the drag
    // outright, so it is swallowed and tracking continues uncaptured.
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* uncaptured drag still tracks while the pointer is over the sheet */
    }
    stop(); // take over from any in-flight animation, at its current value
    drag.current = {
      active: true,
      pointerId: e.pointerId,
      startPointerY: e.clientY,
      // Anchor to wherever the sheet currently *is* on screen. Grab one
      // mid-flight and it keeps its position instead of jumping to a target.
      start: value.current,
      history: [{ y: e.clientY, t: performance.now() }],
    };
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d.active || e.pointerId !== d.pointerId) return;
    const el = panel.current;
    if (!el) return;

    // Pure delta: the sheet moves exactly as far as the finger did, from
    // wherever it was grabbed.
    const raw = d.start + (e.clientY - d.startPointerY) / el.offsetHeight;
    // Past the top, resist rather than stop.
    jump(raw < 0 ? rubberband(raw, 1) : raw);

    d.history.push({ y: e.clientY, t: performance.now() });
    if (d.history.length > 6) d.history.shift();
  }

  function onPointerUp(e: React.PointerEvent) {
    const d = drag.current;
    if (!d.active || e.pointerId !== d.pointerId) return;
    d.active = false;

    const h = panel.current?.offsetHeight || 1;
    const first = d.history[0];
    const last = d.history[d.history.length - 1];
    const dt = Math.max(1, last.t - first.t);
    const velocity = ((last.y - first.y) / dt) * 1000; // px/s, downward positive

    // Where would it land? Decide from the projection, not the release point.
    const landing = value.current + project(velocity) / h;
    const dismiss =
      velocity > CLOSE_VELOCITY ||
      (velocity > -CLOSE_VELOCITY && landing > CLOSE_FRACTION);

    const stay = !dismiss && (open || Boolean(onOpen));

    // Hand the finger's velocity to the spring. A little bounce is earned here
    // and only here, because the motion that follows continues a real throw.
    set(stay ? 0 : 1, { velocity: velocity / h });
    if (stay && !open) onOpen?.();
    if (!stay && open) onClose();
  }

  return (
    <div
      className={cn("fixed inset-0 z-50", !open && "pointer-events-none")}
      aria-hidden={!open}
    >
      <div
        ref={scrim}
        onClick={onClose}
        className="material absolute inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity duration-slow ease-out"
        style={{ opacity: 0 }}
      />

      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        // Caught on its way down, it is not open yet, so focus stays put.
        onMouseDown={(e) => !open && e.preventDefault()}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{ transform: "translate3d(0, 100%, 0)", visibility: "hidden" }}
        className={cn(
          "pointer-events-auto absolute inset-x-0 bottom-0 mx-auto w-full max-w-lg touch-none",
          "rounded-t-xl border border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-lg",
          "outline-none will-change-transform focus-visible:outline-none",
          // Focused from the keyboard, it keeps its own corners.
          "focus-visible:rounded-b-none focus-visible:rounded-t-xl",
          // Reduced-motion styles often give everything a tiny transition. On
          // visibility it would delay the sheet past the moment focus arrives.
          "transition-none",
          className,
        )}
      >
        <div className="flex cursor-grab justify-center py-3 active:cursor-grabbing">
          <span aria-hidden className="h-1 w-9 rounded-full bg-line-strong" />
        </div>
        {/* While it closes you can catch the sheet, but not press what is in
            it, or a double press on a button would count twice. */}
        <div className={cn("px-5 pb-6", !open && "pointer-events-none")}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default Sheet;
