"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Minus, Plus, X } from "lucide-react";
import type { Comparison } from "../../data/crafts";
import { cn } from "../../lib/cn";
import { AnimatedNumber } from "../craft/animated-number";
import { CountField } from "../craft/count-field";
import { HoldToConfirm } from "../craft/hold-to-confirm";
import { MiddleTruncate } from "../craft/middle-truncate";
import { ReasonButton } from "../craft/reason-button";

type Props = { text: Comparison };

const button =
  "min-h-[44px] rounded-md border border-line bg-surface px-4 text-[14px] font-medium text-fg transition-[transform,background-color] duration-fast ease-out hover:bg-surface-hover active:scale-[0.97]";

/**
 * The usual way and this way, next to each other.
 *
 * Both sides really run. Where one control can drive the two of them it does,
 * so the only thing that differs is the thing being shown.
 */
function Sides({
  text,
  control,
  without,
  children,
}: Props & {
  control?: React.ReactNode;
  without: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h2 className="title text-[20px]">Without it, and with it</h2>
          <p className="mt-1.5 text-[15px] leading-relaxed text-muted">
            {text.tryIt}
          </p>
        </div>
        {control}
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4">
        <Side name="Without" result={text.without}>
          {without}
        </Side>
        <Side name="With" result={text.with} good>
          {children}
        </Side>
      </div>
    </section>
  );
}

function Side({
  name,
  result,
  good,
  children,
}: {
  name: string;
  result: string;
  good?: boolean;
  children: React.ReactNode;
}) {
  const id = useId();
  const Icon = good ? Check : X;
  return (
    <div
      role="group"
      aria-labelledby={id}
      className={cn(
        "flex min-w-0 flex-col rounded-lg p-4 sm:p-5",
        good ? "tone-blue" : "tone-plain",
      )}
    >
      <h3
        id={id}
        className="flex items-center gap-2 text-[14px] font-medium text-fg"
      >
        <span
          className={cn(
            "grid h-5 w-5 place-items-center rounded-full",
            good ? "bg-fg text-bg" : "bg-fg/10 text-muted",
          )}
        >
          <Icon size={12} strokeWidth={3} aria-hidden />
        </span>
        {name}
      </h3>
      <div className="grid min-h-[150px] flex-1 place-items-center py-6 sm:min-h-[200px]">
        {children}
      </div>
      <p className="text-[14px] leading-snug text-muted">{result}</p>
    </div>
  );
}

/** Plenty of ones and zeros, the narrowest and widest digits in this font. */
const COUNTS = [1106, 1110, 1111, 1118, 1120, 1171, 1200, 1208, 1211, 1300];

function NumberCompare({ text }: Props) {
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const count = COUNTS[step % COUNTS.length];

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setStep((s) => s + 1), 700);
    return () => clearInterval(timer);
  }, [running]);

  const line =
    "flex items-baseline gap-2 text-[34px] leading-none text-fg sm:text-[40px]";
  const word = <span className="text-[16px] text-muted">people</span>;

  return (
    <Sides
      text={text}
      control={
        <button
          type="button"
          onClick={() => {
            setRunning((r) => !r);
            if (!running) setStep((s) => s + 1);
          }}
          className={cn(button, "min-w-[132px]")}
        >
          {running ? "Stop" : "Start the count"}
        </button>
      }
      without={
        // Left-aligned in a fixed box: centred, the number would move as well.
        <p className={cn(line, "title w-[180px] sm:w-[200px]")}>
          <span data-number>{count.toLocaleString("en-US")}</span>
          {word}
        </p>
      }
    >
      <p className={cn(line, "title w-[180px] sm:w-[200px]")}>
        <AnimatedNumber value={count} />
        {word}
      </p>
    </Sides>
  );
}

const NAMES = [
  "Riverside Hall door count, Friday",
  "Riverside Hall door count, Saturday",
  "Riverside Hall door count, Sunday",
];

function TruncateCompare({ text }: Props) {
  const [width, setWidth] = useState(180);

  const list = (row: (name: string) => React.ReactNode) => (
    <ul
      style={{ width }}
      className="max-w-full divide-y divide-line rounded-md border border-line bg-surface text-[14px] text-fg"
    >
      {NAMES.map((name) => (
        <li key={name} className="px-3 py-2.5">
          {row(name)}
        </li>
      ))}
    </ul>
  );

  return (
    <Sides
      text={text}
      control={
        <label className="flex min-h-[44px] w-full items-center gap-3 text-[14px] text-muted sm:w-[240px]">
          Width
          <input
            type="range"
            min={130}
            max={280}
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
            className="min-h-[44px] min-w-0 flex-1 accent-[rgb(var(--accent))]"
          />
        </label>
      }
      without={list((name) => (
        <span title={name} className="block truncate">
          {name}
        </span>
      ))}
    >
      {list((name) => (
        <MiddleTruncate tail={10}>{name}</MiddleTruncate>
      ))}
    </Sides>
  );
}

const REPORTS = ["Monday report", "Tuesday report", "Wednesday report"];

function HoldCompare({ text }: Props) {
  const [left, setLeft] = useState(REPORTS.length);
  const [right, setRight] = useState(REPORTS.length);
  const full = left === REPORTS.length && right === REPORTS.length;

  const reports = (n: number) => (
    <ul className="w-[200px] space-y-1.5">
      {REPORTS.map((name, i) => (
        <li
          key={name}
          className={cn(
            "rounded-md border px-3 py-2 text-[13px] leading-none",
            i < n
              ? "border-line bg-surface text-fg"
              : "border-dashed border-line-strong text-dim",
          )}
        >
          {i < n ? name : "Deleted"}
        </li>
      ))}
    </ul>
  );

  return (
    <Sides
      text={text}
      control={
        <button
          type="button"
          aria-disabled={full || undefined}
          onClick={() => {
            setLeft(REPORTS.length);
            setRight(REPORTS.length);
          }}
          className={cn(button, full && "cursor-default text-dim")}
        >
          Put them back
        </button>
      }
      without={
        <div className="grid justify-items-center gap-4">
          {reports(left)}
          <button
            type="button"
            onClick={() => setLeft((n) => Math.max(0, n - 1))}
            className={button}
          >
            Delete
          </button>
        </div>
      }
    >
      <div className="grid justify-items-center gap-4">
        {reports(right)}
        <HoldToConfirm
          onConfirm={() => setRight((n) => Math.max(0, n - 1))}
          className="min-h-[44px] px-4 text-[14px] text-fg"
        >
          Hold to delete
        </HoldToConfirm>
      </div>
    </Sides>
  );
}

const MAX = 500;

/** The usual number box: it corrects the value on every keystroke. */
function ClampedField({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  const id = useId();
  const clamp = (n: number) => Math.min(MAX, Math.max(1, n));
  const step = (by: 1 | -1) => (
    <button
      type="button"
      aria-label={by === 1 ? "Increase Accounts" : "Decrease Accounts"}
      onClick={() => onChange(clamp(value + by))}
      className="grid w-11 place-items-center text-muted transition-colors duration-fast ease-out hover:bg-surface-hover hover:text-fg"
    >
      {by === 1 ? <Plus size={15} /> : <Minus size={15} />}
    </button>
  );

  return (
    <div className="inline-grid gap-1.5">
      <label htmlFor={id} className="text-[13px] text-muted">
        Accounts
      </label>
      <div className="inline-flex h-11 overflow-hidden rounded-md border border-line bg-surface">
        {step(-1)}
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={value}
          onFocus={(e) => e.target.select()}
          onChange={(e) =>
            onChange(clamp(Number(e.target.value.replace(/\D/g, ""))))
          }
          className="w-14 border-x border-line bg-transparent text-center text-[16px] font-medium tabular-nums text-fg"
        />
        {step(1)}
      </div>
    </div>
  );
}

/** Puts text in a field the way a keyboard does, so its own handler runs. */
function enter(input: HTMLInputElement, text: string) {
  Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set?.call(input, text);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

function CountCompare({ text }: Props) {
  const [left, setLeft] = useState(2);
  const [right, setRight] = useState(2);
  const [typing, setTyping] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const stop = () => timers.current.forEach(clearTimeout);
  useEffect(() => stop, []);

  function type() {
    if (typing) return;
    setTyping(true);
    const each = (next: (now: string) => string) =>
      root.current
        ?.querySelectorAll("input")
        .forEach((input) => enter(input, next(input.value)));
    const at = (ms: number, run: () => void) => setTimeout(run, ms);
    each(() => "");
    timers.current = [
      at(700, () => each((now) => `${now}1`)),
      at(1200, () => each((now) => `${now}2`)),
      at(1300, () => setTyping(false)),
    ];
  }

  return (
    <div ref={root}>
      <Sides
        text={text}
        control={
          <button
            type="button"
            aria-disabled={typing || undefined}
            onClick={type}
            className={cn(button, "min-w-[148px]")}
          >
            {typing ? "Typing 12…" : "Type 12 in both"}
          </button>
        }
        without={<ClampedField value={left} onChange={setLeft} />}
      >
        <CountField
          label="Accounts"
          value={right}
          onChange={setRight}
          max={MAX}
        />
      </Sides>
    </div>
  );
}

function ReasonCompare({ text }: Props) {
  const seats = (
    <p className="text-[13px] leading-none text-muted">3 of 3 seats used</p>
  );
  return (
    <Sides
      text={text}
      without={
        <div className="grid min-h-[92px] w-[210px] content-start gap-3">
          {seats}
          <button
            type="button"
            disabled
            className={cn(
              button,
              "cursor-not-allowed justify-self-start opacity-50 hover:bg-surface active:scale-100",
            )}
          >
            Add account
          </button>
        </div>
      }
    >
      <div className="grid min-h-[92px] w-[210px] content-start gap-3">
        {seats}
        <ReasonButton
          onPress={() => {}}
          reason="All 3 seats are used. Free one first."
          className="min-h-[44px] px-4 text-[14px]"
        >
          Add account
        </ReasonButton>
      </div>
    </Sides>
  );
}

const registry: Record<string, React.ComponentType<Props>> = {
  "animated-number": NumberCompare,
  "middle-truncate": TruncateCompare,
  "hold-to-confirm": HoldCompare,
  "count-field": CountCompare,
  "reason-button": ReasonCompare,
};

/** Keyed by id, like the demos, so data/crafts.ts stays plain data. */
export default function CraftCompare({ id, text }: { id: string } & Props) {
  const Compare = registry[id];
  return Compare ? <Compare text={text} /> : null;
}
