"use client";

import { useLayoutEffect, useReducer, useRef } from "react";
import { Check, Minus, Undo2 } from "lucide-react";
import { Kbd } from "./kbd";
import { cn } from "../../lib/cn";

export type Draft = {
  id: string;
  author: string;
  role: string;
  /** What they posted. */
  post: string;
  /** The reply that was written for you. */
  reply: string;
};

type Verdict = "approved" | "skipped";

type State = {
  /** One per card you have dealt with, in order. Its length is your place. */
  verdicts: Verdict[];
  /** Replies you changed, by draft id. */
  edits: Record<string, string>;
  /** The text in the box while it is open. */
  editing: string | null;
  last: "start" | "undone" | "blank" | Verdict;
};

type Action =
  | { type: "approve"; id: string }
  | { type: "skip" }
  | { type: "edit"; text: string }
  | { type: "cancel" }
  | { type: "undo" }
  | { type: "reset" };

const start: State = { verdicts: [], edits: {}, editing: null, last: "start" };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "approve": {
      if (s.editing !== null && !s.editing.trim()) {
        return { ...s, last: "blank" };
      }
      return {
        verdicts: [...s.verdicts, "approved"],
        edits:
          s.editing === null
            ? s.edits
            : { ...s.edits, [a.id]: s.editing.trim() },
        editing: null,
        last: "approved",
      };
    }
    case "skip":
      return { ...s, verdicts: [...s.verdicts, "skipped"], last: "skipped" };
    case "edit":
      return { ...s, editing: a.text };
    case "cancel":
      return { ...s, editing: null };
    case "undo":
      return s.verdicts.length === 0
        ? s
        : { ...s, verdicts: s.verdicts.slice(0, -1), last: "undone" };
    case "reset":
      return start;
  }
}

type Props = {
  items: Draft[];
  /** The button on the last card. */
  finishLabel?: string;
  /** Gets the approved replies, edits included. Nothing leaves before this. */
  onFinish?: (approved: { id: string; reply: string }[]) => void;
  className?: string;
};

/**
 * Replies written for you, waiting for a yes.
 *
 * Your place in the queue is the number of decisions you have made, and nothing
 * else. So undo is not a special case: take the last decision off, and the card
 * comes back along the path it left by, from wherever it has got to, with your
 * edit still in it.
 *
 * Nothing is sent until the end, which is what makes that undo a real one.
 *
 * The letter keys only work while focus is inside. A page-wide "A" would approve
 * something for a person who was typing somewhere else.
 */
export function ReviewQueue({
  items,
  finishLabel = "Send",
  onFinish,
  className,
}: Props) {
  const [state, dispatch] = useReducer(reducer, start);
  const { verdicts, edits, editing } = state;
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  const at = verdicts.length;
  const item = items[at];
  const open = editing !== null;
  const replyTo = (d: Draft) => edits[d.id] ?? d.reply;

  const approve = () => item && dispatch({ type: "approve", id: item.id });
  const skip = () => item && dispatch({ type: "skip" });
  const edit = () => item && dispatch({ type: "edit", text: replyTo(item) });
  const undo = () => !open && dispatch({ type: "undo" });

  useLayoutEffect(() => {
    if (open) {
      const queue = root.current;
      const el = box.current;
      el?.focus({ preventScroll: true });
      el?.setSelectionRange(el.value.length, el.value.length);
      return () => {
        // The box took the focus away with it. Keep it here, so the next key
        // still works.
        if (document.activeElement === document.body) {
          queue?.focus({ preventScroll: true });
        }
      };
    }
  }, [open]);

  function onKeyDown(e: React.KeyboardEvent) {
    const key = e.key.toLowerCase();
    const mod = e.metaKey || e.ctrlKey;
    if (e.nativeEvent.isComposing) return;

    if (open) {
      if (key === "escape") dispatch({ type: "cancel" });
      else if (key === "enter" && mod) approve();
      else return;
    } else {
      // Holding a key down must not run through the whole queue.
      if (e.repeat || e.altKey || e.shiftKey) return;
      if (key === "z") undo();
      else if (mod) return;
      else if (key === "a") approve();
      else if (key === "s") skip();
      else if (key === "e") edit();
      else return;
    }
    e.preventDefault();
  }

  function finish() {
    onFinish?.(
      items
        .filter((_, i) => verdicts[i] === "approved")
        .map((d) => ({ id: d.id, reply: replyTo(d) })),
    );
    dispatch({ type: "reset" });
    root.current?.focus({ preventScroll: true });
  }

  return (
    <div
      ref={root}
      role="group"
      aria-label="Replies to check"
      // Lets a click anywhere on the card switch the keys on.
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className={cn(
        "group/queue w-full focus-visible:outline-offset-8",
        className,
      )}
    >
      <div aria-hidden className="flex gap-1">
        {items.map((d, i) => (
          <span
            key={d.id}
            className={cn(
              "h-1.5 flex-1 rounded-full border transition-colors duration-fast ease-out",
              verdicts[i] === "approved" && "border-accent bg-accent",
              verdicts[i] === "skipped" && "border-muted bg-transparent",
              !verdicts[i] && "border-transparent",
              !verdicts[i] && (i === at ? "bg-muted" : "bg-fg/15"),
            )}
          />
        ))}
      </div>

      {/* Every card sits in the same grid cell. pb leaves room for the two behind. */}
      <div className="mt-4 grid pb-8">
        {items.map((d, i) =>
          i < at - 2 || i > at + 3 ? null : (
            <Card
              key={d.id}
              depth={i - at}
              verdict={verdicts[i]}
              z={items.length - i}
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent-soft text-[12px] font-medium text-fg"
                >
                  {initials(d.author)}
                </span>
                <p className="min-w-0 leading-tight">
                  <span className="block truncate text-[14px] font-medium text-fg">
                    {d.author}
                  </span>
                  <span className="mt-0.5 block truncate text-[12px] text-muted">
                    {d.role}
                  </span>
                </p>
              </div>
              <p className="mt-3 line-clamp-3 h-[63px] text-[14px] leading-[21px] text-fg sm:line-clamp-2 sm:h-[42px]">
                {d.post}
              </p>
              <p className="mt-3 text-[12px] text-muted">
                {edits[d.id] === undefined ? "Drafted reply" : "Your version"}
              </p>
              {i === at && open ? (
                <textarea
                  ref={box}
                  aria-label={`Reply to ${d.author}`}
                  value={editing}
                  onChange={(e) =>
                    dispatch({ type: "edit", text: e.target.value })
                  }
                  className={cn(REPLY, "resize-none border-line-strong bg-bg")}
                />
              ) : (
                <p className={cn(REPLY, "border-transparent bg-bg-subtle")}>
                  {replyTo(d)}
                </p>
              )}
            </Card>
          ),
        )}
        {at >= items.length - 3 ? (
          <Card depth={items.length - at} z={0}>
            <p className="title text-[18px] text-fg">
              {items.length === 0 ? "Nothing to check" : "All checked"}
            </p>
            <ul className="mt-3 flex-1 space-y-2 text-[13px] leading-tight">
              {items.slice(0, 5).map((d, i) => (
                <li key={d.id} className="flex items-center gap-2">
                  {verdicts[i] === "approved" ? (
                    <Check
                      size={14}
                      aria-label="Approved"
                      className="shrink-0 text-accent"
                    />
                  ) : (
                    <Minus
                      size={14}
                      aria-label="Skipped"
                      className="shrink-0 text-muted"
                    />
                  )}
                  <span className="shrink-0 text-fg">{d.author}</span>
                  <span className="min-w-0 truncate text-muted">
                    {verdicts[i] === "approved" ? replyTo(d) : "Skipped"}
                  </span>
                </li>
              ))}
              {items.length > 5 ? (
                <li className="text-muted">and {items.length - 5} more</li>
              ) : null}
            </ul>
            {items.length > 0 ? (
              <button
                type="button"
                onClick={finish}
                className={cn(
                  BUTTON,
                  "mt-3 border border-line bg-surface text-fg hover:bg-surface-hover",
                )}
              >
                {finishLabel}
              </button>
            ) : null}
          </Card>
        ) : null}
      </div>

      <div className="grid grid-cols-4 gap-2">
        {open ? (
          <button
            type="button"
            onClick={() => dispatch({ type: "cancel" })}
            className={cn(BUTTON, QUIET, "col-span-2")}
          >
            Cancel <Key>Esc</Key>
          </button>
        ) : (
          <>
            <button
              type="button"
              aria-disabled={!item}
              onClick={skip}
              className={cn(BUTTON, QUIET)}
            >
              Skip <Key>S</Key>
            </button>
            <button
              type="button"
              aria-disabled={!item}
              onClick={edit}
              className={cn(BUTTON, QUIET)}
            >
              Edit <Key>E</Key>
            </button>
          </>
        )}
        <button
          type="button"
          aria-disabled={!item}
          onClick={approve}
          className={cn(BUTTON, "col-span-2 bg-fg text-bg hover:opacity-90")}
        >
          Approve
          {open ? <Key dark>mod</Key> : null}
          <Key dark>{open ? "↵" : "A"}</Key>
        </button>
      </div>

      <div className="mt-2 flex min-h-[44px] items-center justify-between gap-3">
        <p role="status" className="text-[13px] leading-snug text-muted">
          {said(state, items.length)}
          {item ? <span className="sr-only"> Now, {item.author}.</span> : null}
        </p>
        <button
          type="button"
          aria-disabled={at === 0 || open}
          onClick={undo}
          className={cn(
            BUTTON,
            "-mr-2.5 shrink-0 px-2.5 text-muted hover:text-fg",
          )}
        >
          <Undo2 size={14} aria-hidden /> Undo <Key>Z</Key>
        </button>
      </div>
    </div>
  );
}

/** Reading and editing share this, so opening the box moves nothing. */
const REPLY =
  // 16px on a phone: iOS zooms the page into any smaller field.
  "mt-1.5 block h-[122px] w-full overflow-y-auto whitespace-pre-wrap break-words rounded-sm border px-3 py-2 text-[16px] leading-[24px] text-fg sm:h-[82px] sm:text-[14px] sm:leading-[21px]";

const BUTTON =
  "inline-flex h-11 touch-manipulation select-none items-center justify-center gap-1.5 rounded-md text-[14px] font-medium transition-[transform,background-color,color,opacity] duration-fast ease-out active:scale-[0.97] aria-disabled:pointer-events-none aria-disabled:opacity-40";

const QUIET = "border border-line bg-surface text-fg hover:bg-surface-hover";

function said({ last, editing, verdicts }: State, total: number) {
  const left = total - verdicts.length;
  const rest = left === 0 ? "That was the last one." : `${left} left.`;
  if (editing !== null) {
    return last === "blank" && !editing.trim()
      ? "Write something first."
      : "Nothing is sent yet.";
  }
  switch (last) {
    case "approved":
      return `Approved. ${rest}`;
    case "skipped":
      return `Skipped. ${rest}`;
    case "undone":
      return `Taken back. ${rest}`;
    default:
      return `${left} ${left === 1 ? "reply" : "replies"} to check`;
  }
}

function initials(name: string) {
  const words = name.trim().split(/\s+/);
  const ends = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return ends.map((w) => Array.from(w)[0]).join("");
}

/**
 * A card's place comes from its depth alone: below zero it is dealt with and off
 * to one side, zero is on top, above zero is waiting underneath. These are
 * transitions, not keyframes, so undoing halfway turns the card round where it is.
 */
function Card({
  depth,
  verdict,
  z,
  children,
}: {
  depth: number;
  verdict?: Verdict;
  z: number;
  children: React.ReactNode;
}) {
  const side = verdict === "approved" ? 1 : -1;
  return (
    <div
      inert={depth !== 0}
      style={{
        zIndex: z,
        opacity: depth < 0 || depth > 2 ? 0 : 1,
        // Leaving, it stays solid until it is clear of the next card. Fade it
        // at the same rate as it moves and you read two replies at once.
        transitionTimingFunction:
          depth < 0 ? "var(--ease-out), ease-in" : undefined,
        transform:
          depth < 0
            ? `translateX(${side * 105}%) rotate(${side * 3}deg)`
            : `translateY(${depth * 10}px) scale(${1 - depth * 0.04})`,
      }}
      className={cn(
        "relative flex min-w-0 origin-bottom flex-col rounded-lg border border-line bg-surface p-4 shadow-sm [grid-area:1/1] sm:p-5",
        "transition-[transform,opacity] duration-slow ease-out motion-reduce:transition-none",
      )}
    >
      {children}
    </div>
  );
}

/** Hidden on touch screens. Faint until focus is inside and the key works. */
function Key({ children, dark }: { children: string; dark?: boolean }) {
  return (
    <span
      aria-hidden
      className="hidden opacity-60 transition-opacity duration-fast ease-out group-focus-within/queue:opacity-100 [@media(hover:hover)]:inline-flex"
    >
      <Kbd className={dark ? "border-bg/30 bg-transparent text-bg" : undefined}>
        {children}
      </Kbd>
    </span>
  );
}

export default ReviewQueue;
