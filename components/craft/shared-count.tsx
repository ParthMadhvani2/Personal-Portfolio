"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { Wifi, WifiOff } from "lucide-react";
import { AnimatedNumber } from "./animated-number";
import { cn } from "../../lib/cn";

type Tap = { id: number; by: 1 | -1 };

type Phone = {
  online: boolean;
  /** The shared total when this phone last heard it. */
  seen: number;
  /** Taps made here that have not arrived yet, oldest first. */
  waiting: Tap[];
};

type State = {
  total: number;
  nextId: number;
  phones: [Phone, Phone];
  /** A phone came back with something to share, and nobody has tapped since. */
  rejoined: boolean;
};

type Action =
  | { type: "tap"; phone: number; by: 1 | -1 }
  | { type: "signal"; phone: number }
  | { type: "arrive"; phone: number; id: number; taps: number };

const count = (n: number, t: Tap) => Math.max(0, n + t.by);

/** What a phone shows: the last total it heard, plus its own taps on top. */
const shown = (p: Phone) => p.waiting.reduce(count, p.seen);

const start = (n: number): State => ({
  total: n,
  nextId: 1,
  phones: [
    { online: true, seen: n, waiting: [] },
    { online: true, seen: n, waiting: [] },
  ],
  rejoined: false,
});

function reducer(s: State, a: Action): State {
  const p = s.phones[a.phone];
  const change = (next: Partial<Phone>, others?: Partial<Phone>) =>
    s.phones.map((q, i) =>
      i === a.phone ? { ...q, ...next } : { ...q, ...others },
    ) as State["phones"];

  switch (a.type) {
    case "tap": {
      if (a.by === -1 && shown(p) === 0) return s;
      const tap = { id: s.nextId, by: a.by };
      return {
        ...s,
        nextId: s.nextId + 1,
        phones: change({ waiting: [...p.waiting, tap] }),
        rejoined: false,
      };
    }
    case "signal":
      return p.online
        ? { ...s, phones: change({ online: false }), rejoined: false }
        : {
            ...s,
            phones: change({ online: true, seen: s.total }),
            rejoined: p.waiting.length > 0 || p.seen !== s.total,
          };
    case "arrive": {
      // The id makes a repeat harmless: a tap that already arrived is not first
      // in line any more, so it cannot be counted twice.
      if (p.waiting[0]?.id !== a.id) return s;
      const total = p.waiting.slice(0, a.taps).reduce(count, s.total);
      const phones = change({ seen: total, waiting: p.waiting.slice(a.taps) });
      const other = 1 - a.phone;
      if (phones[other].online) {
        phones[other] = { ...phones[other], seen: total };
      }
      return { ...s, total, phones };
    }
  }
}

type Props = {
  /** What the two phones are called. */
  names?: [string, string];
  /** The count both phones start on. */
  initial?: number;
  className?: string;
};

/**
 * Two phones, one count, and a signal you can cut.
 *
 * A phone sends its taps, never its total. Send totals and the last phone to
 * reconnect overwrites everything the other one counted. Send taps and there is
 * nothing to overwrite: they add up, however late they arrive.
 *
 * A phone also never waits for the network to count. It shows the last total it
 * heard with its own taps on top, so cutting the signal changes nothing under
 * your thumb.
 */
export function SharedCount({
  names = ["Front door", "Back door"],
  initial = 28,
  className,
}: Props) {
  const [state, dispatch] = useReducer(reducer, initial, start);
  const { phones } = state;

  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-center justify-between">
        <PhoneCard name={names[0]} phone={phones[0]} at={0} send={dispatch} />
        <div aria-hidden className="relative h-2 min-w-0 flex-1">
          {phones.map((p, i) => (
            <span
              key={i}
              className={cn(
                "absolute top-1/2 w-1/2 border-t",
                i === 0 ? "left-0" : "right-0",
                p.online
                  ? "border-dim/60"
                  : "border-dashed border-dim/60 opacity-50",
              )}
            />
          ))}
          {phones.map((p, i) =>
            p.online && p.waiting[0] ? (
              <Flight
                key={p.waiting[0].id}
                from={i}
                through={phones[1 - i].online}
                queue={p.waiting.length}
                onArrive={(taps) =>
                  dispatch({
                    type: "arrive",
                    phone: i,
                    id: p.waiting[0].id,
                    taps,
                  })
                }
              />
            ) : null,
          )}
          <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dim bg-surface" />
        </div>
        <PhoneCard name={names[1]} phone={phones[1]} at={1} send={dispatch} />
      </div>
      <p
        role="status"
        className="mt-4 min-h-[2.75em] text-balance text-center text-[13px] leading-snug text-muted"
      >
        {caption(state, names)}
      </p>
    </div>
  );
}

function caption({ phones, rejoined, total }: State, names: [string, string]) {
  const off = phones.findIndex((p) => !p.online);
  if (off !== -1) {
    if (!phones[1 - off].online)
      return "No signal anywhere. Both keep counting.";
    const n = phones[off].waiting.length;
    return n === 0
      ? `${names[off]} has no signal. Tap both phones.`
      : `${names[off]} has ${n} ${n === 1 ? "tap" : "taps"} to send. Turn its signal on.`;
  }
  if (rejoined && phones.every((p) => p.waiting.length === 0)) {
    return `Both say ${total}. No tap was lost.`;
  }
  return "Tap either phone, then cut a signal";
}

function PhoneCard({
  name,
  phone,
  at,
  send,
}: {
  name: string;
  phone: Phone;
  at: number;
  send: (a: Action) => void;
}) {
  const Signal = phone.online ? Wifi : WifiOff;
  // The first tap of an online phone is already on its way across.
  const held = phone.online ? phone.waiting.slice(1) : phone.waiting;

  return (
    <div
      role="group"
      aria-label={name}
      className="w-[calc(50%-14px)] max-w-[156px] shrink-0 rounded-[24px] border border-line-strong bg-surface p-2 shadow-md"
    >
      <span
        aria-hidden
        className="mx-auto mt-1 block h-1 w-8 rounded-full bg-line-strong"
      />
      <p className="mt-3 text-center text-[12px] text-muted">{name}</p>
      <p className="title mt-1 text-center text-[40px] leading-none text-fg">
        <AnimatedNumber value={shown(phone)} />
      </p>
      <div
        aria-hidden
        className="mt-2 flex h-3 items-center justify-center gap-[3px]"
      >
        {held.slice(0, 6).map((t) => (
          <span key={t.id} className="h-1.5 w-1.5 rounded-full bg-accent" />
        ))}
        {held.length > 6 ? (
          <span className="ml-0.5 text-[11px] leading-none text-muted tnum">
            +{held.length - 6}
          </span>
        ) : null}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        {([-1, 1] as const).map((by) => (
          <button
            key={by}
            type="button"
            aria-label={`${by === 1 ? "Add one" : "Take one off"}, ${name}`}
            onClick={() => send({ type: "tap", phone: at, by })}
            className={cn(
              "grid h-11 touch-manipulation select-none place-items-center rounded-md text-[20px]",
              "transition-[transform,background-color,opacity] duration-fast ease-out active:scale-[0.94]",
              by === 1
                ? "bg-fg text-bg hover:opacity-90"
                : "border border-line bg-surface text-fg hover:bg-surface-hover",
            )}
          >
            {by === 1 ? "+" : "−"}
          </button>
        ))}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={phone.online}
        aria-label={`Signal, ${name}`}
        onClick={() => send({ type: "signal", phone: at })}
        className="mt-1.5 flex h-10 w-full items-center justify-center gap-1.5 rounded-b-[16px] rounded-t-md text-[12px] font-medium text-muted transition-[transform,background-color,color] duration-fast ease-out hover:bg-surface-hover hover:text-fg active:scale-[0.97]"
      >
        <Signal size={14} aria-hidden />
        {phone.online ? "Signal on" : "No signal"}
      </button>
    </div>
  );
}

/**
 * One tap on its way across. The animation is the timer, so the dot reaching
 * the other phone and the number changing there are the same moment. Cutting the
 * signal unmounts it, and the tap goes back to waiting.
 */
function Flight({
  from,
  through,
  queue,
  onArrive,
}: {
  from: number;
  /** The other phone is listening, so the dot goes all the way. */
  through: boolean;
  queue: number;
  onArrive: (taps: number) => void;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const arrive = useRef(onArrive);
  // Fixed at take-off. A long queue leaves in a rush, several taps to a trip,
  // and the last few go one by one, slowly enough to follow.
  const [trip] = useState(() => ({
    to: (from === 0 ? 1 : -1) * (through ? 100 : 50),
    ms: Math.max(30, 320 / queue),
    taps: Math.ceil(queue / 6),
  }));

  useEffect(() => {
    arrive.current = onArrive;
  }, [onArrive]);

  useEffect(() => {
    const a = ref.current?.animate(
      [
        { transform: "translateX(0)" },
        { transform: `translateX(${trip.to}%)` },
      ],
      { duration: trip.ms, easing: "ease-in-out", fill: "forwards" },
    );
    if (!a) return;
    a.onfinish = () => arrive.current(trip.taps);
    return () => a.cancel();
  }, [trip]);

  return (
    <span ref={ref} className="absolute inset-0 motion-reduce:opacity-0">
      <span
        className={cn(
          "absolute top-0 h-2 w-2 rounded-full bg-accent",
          from === 0 ? "-left-1" : "-right-1",
        )}
      />
    </span>
  );
}

export default SharedCount;
