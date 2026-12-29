"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, Keyboard, Settings2, Trash2 } from "lucide-react";
// Lucide dropped brand marks in 1.0; Feather is the set it was forked from,
// so the GitHub mark matches the stroke style of the icons beside it.
import { FiGithub } from "react-icons/fi";
import { cn } from "../../lib/cn";
import { AnimatedNumber } from "../craft/animated-number";
import { CountField } from "../craft/count-field";
import { LeadTable, type Lead } from "../craft/lead-table";
import { MiddleTruncate } from "../craft/middle-truncate";
import { ReasonButton } from "../craft/reason-button";
import { ReviewQueue, type Draft } from "../craft/review-queue";
import { UndoChip } from "../craft/undo-chip";
import { CopyButton } from "../craft/copy-button";
import { HoldToConfirm } from "../craft/hold-to-confirm";
import { Marquee } from "../craft/marquee";
import { SegmentedControl } from "../craft/segmented-control";
import { SharedCount } from "../craft/shared-count";
import { Sheet } from "../craft/sheet";
import { SpotlightCard } from "../craft/spotlight-card";
import { StatusPill } from "../craft/status-pill";
import { BrowserFrame } from "../craft/browser-frame";
import { CommandMenu } from "../craft/command-menu";
import { Reveal } from "../craft/reveal";
import { Squircle } from "../craft/squircle";
import { ThemeToggle } from "../craft/theme-toggle";
import { Tooltip, TooltipProvider } from "../craft/tooltip";
import {
  BucketDemo,
  CrumbsDemo,
  DominoDemo,
  EmberDemo,
  TopDemo,
} from "./craft-demos-literal";

function UndoDemo() {
  const [count, setCount] = useState(58);
  const addRef = useRef<HTMLButtonElement>(null);
  const [last, setLast] = useState<{ by: 1 | -1; key: number } | null>(null);
  const tap = (by: 1 | -1) => {
    setCount((c) => c + by);
    setLast((l) => ({ by, key: (l?.key ?? 0) + 1 }));
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-4">
        {([-1, 1] as const).map((by) => (
          <button
            key={by}
            ref={by === 1 ? addRef : undefined}
            type="button"
            aria-label={by === 1 ? "Add one" : "Take one off"}
            onClick={() => tap(by)}
            className={cn(
              "grid h-11 w-11 place-items-center rounded-md border border-line bg-surface text-[18px] text-fg transition-[transform,background-color] duration-fast ease-out hover:bg-surface-hover active:scale-[0.94]",
              by === 1 && "order-last",
            )}
          >
            {by === 1 ? "+" : "−"}
          </button>
        ))}
        <span className="title min-w-[3ch] text-center text-[30px] tabular-nums text-fg">
          <AnimatedNumber value={count} />
        </span>
      </div>
      <div className="flex h-9 items-center">
        {last ? (
          <UndoChip
            label={last.by === 1 ? "+1" : "−1"}
            actionKey={last.key}
            returnFocusTo={addRef}
            onUndo={() => {
              setCount((c) => c - last.by);
              setLast(null);
            }}
            onExpire={() => setLast(null)}
          />
        ) : (
          <span className="text-[12px] text-dim">
            Tap, then change your mind
          </span>
        )}
      </div>
    </div>
  );
}

/** Made-up people. Two of the replies are weak on purpose. */
const DRAFTS: Draft[] = [
  {
    id: "bakery",
    author: "Maya Iyer",
    role: "Runs a bakery",
    post: "We stopped taking orders in chat messages in March. Missed orders went from nine a week to one.",
    reply:
      "What happens with the one that still slips through? That sounds like the interesting part.",
  },
  {
    id: "support",
    author: "Tom Adeyemi",
    role: "Leads a support team",
    post: "Our longest ticket ran to 212 replies. The fix was one sentence in the docs.",
    reply: "Amazing insights! Thanks for sharing.",
  },
  {
    id: "warehouse",
    author: "Lena Fischer",
    role: "Manages a warehouse",
    post: "We painted lines on the floor to show where pallets go. Nobody reads the signs. Everybody follows the lines.",
    reply: "Did you take the signs down after that, or are they still up?",
  },
  {
    id: "clinic",
    author: "Ravi Menon",
    role: "Owns a clinic",
    post: "Half of our no-shows had booked more than three weeks ahead.",
    reply:
      "Did a reminder the day before fix it, or did you stop taking bookings that far out?",
  },
  {
    id: "venue",
    author: "Sofia Duarte",
    role: "Books shows for a small venue",
    post: "Doors at 7, show at 8, and 400 people arrive at 7:55. Every single time.",
    reply: "So true! Great post.",
  },
];

const ReviewDemo = () => (
  <ReviewQueue items={DRAFTS} finishLabel="Start again" />
);

/** Made-up people at made-up companies. */
const LEADS: Required<Lead>[] = [
  {
    id: "larkfield",
    name: "Priya Raman",
    role: "Operations, Larkfield Foods",
    email: "priya@larkfield.example",
    fit: 41,
  },
  {
    id: "tiles",
    name: "Jonas Weber",
    role: "Owner, Weber Tiles",
    email: null,
    fit: 74,
  },
  {
    id: "dental",
    name: "Amara Obi",
    role: "Manager, Northgate Dental",
    email: "amara.obi@northgate.example",
    fit: 88,
  },
  {
    id: "cycles",
    name: "Luca Ferri",
    role: "Founder, Ferri Cycles",
    email: "luca@ferricycles.example",
    fit: 63,
  },
  {
    id: "supply",
    name: "Hannah Cole",
    role: "Buyer, Coldwater Supply",
    email: "hannah.cole@coldwater.example",
    fit: 95,
  },
  {
    id: "roofing",
    name: "Diego Santos",
    role: "Site lead, Santos Roofing",
    email: "diego@santosroofing.example",
    fit: 57,
  },
];

const FIELDS = ["role", "email", "fit"] as const;
/** The first row is there from the start, so the table explains itself. */
const FIRST_ROW: number = FIELDS.length;
const LAST = LEADS.length * FIELDS.length;

function LeadDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [run, setRun] = useState(0);
  const [found, setFound] = useState(FIRST_ROW);
  const done = found === LAST;

  // Only while it is on screen, or it would finish before anyone got there.
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), {
      threshold: 0.4,
    });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || done) return;
    const timer = setTimeout(() => setFound((n) => n + 1), 420);
    return () => clearTimeout(timer);
  }, [seen, done, found]);

  const leads = LEADS.map((lead, row) => {
    const known: Lead = { id: lead.id, name: lead.name };
    FIELDS.forEach((field, i) => {
      if (row * FIELDS.length + i < found) {
        Object.assign(known, { [field]: lead[field] });
      }
    });
    return known;
  });

  return (
    <div ref={ref} className="grid justify-items-center gap-2">
      <LeadTable key={run} leads={leads} />
      <button
        type="button"
        onClick={() => {
          setRun((n) => n + 1);
          setFound(FIRST_ROW);
        }}
        className="h-11 rounded-md px-3 text-[13px] font-medium text-muted transition-[transform,color] duration-fast ease-out hover:text-fg active:scale-[0.97]"
      >
        Fill it again
      </button>
    </div>
  );
}

const PRICE_STEPS = [
  { from: 5, each: 25 },
  { from: 3, each: 27 },
  { from: 1, each: 29 },
];

function CountFieldDemo() {
  const [seats, setSeats] = useState(2);
  const each = PRICE_STEPS.find((s) => seats >= s.from)?.each ?? 29;

  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
      <CountField label="Accounts" value={seats} onChange={setSeats} max={50} />
      <p className="text-[13px] text-muted" aria-live="polite">
        <span className="block text-[22px] font-medium tabular-nums text-fg">
          ${(seats * each).toLocaleString("en-US")}
        </span>
        ${each} each, a month
      </p>
    </div>
  );
}

function ReasonDemo() {
  const [accounts, setAccounts] = useState(1);
  const full = accounts >= 3;

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex min-h-[36px] items-center gap-3 text-[13px] tabular-nums text-muted">
        {accounts} of 3 seats used
        {accounts > 1 ? (
          <button
            type="button"
            onClick={() => setAccounts((a) => a - 1)}
            className="min-h-[36px] underline decoration-line underline-offset-4 transition-colors duration-fast ease-out hover:text-fg"
          >
            Free a seat
          </button>
        ) : null}
      </div>
      <ReasonButton
        onPress={() => setAccounts((a) => a + 1)}
        reason={full ? "All 3 seats are used. Free one first." : undefined}
      >
        Add account
      </ReasonButton>
    </div>
  );
}

const WORKSPACES = [
  "Northwind Holdings Enterprise, North",
  "Northwind Holdings Enterprise, South",
  "Northwind Holdings Enterprise, Personal",
];

function TruncateDemo() {
  const [width, setWidth] = useState(190);

  return (
    <div className="w-full">
      <label className="flex items-center gap-3 text-[13px] text-muted">
        Width
        <input
          type="range"
          min={130}
          max={300}
          value={width}
          onChange={(e) => setWidth(Number(e.target.value))}
          className="min-h-[32px] min-w-0 flex-1 accent-[rgb(var(--accent))]"
        />
      </label>
      <ul
        style={{ width }}
        className="mt-3 max-w-full divide-y divide-line rounded-md border border-line bg-surface text-[13px] text-fg"
      >
        {WORKSPACES.map((w) => (
          <li key={w} className="px-3 py-2">
            <MiddleTruncate tail={10}>{w}</MiddleTruncate>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CopyDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <CopyButton value="npx create-next-app@latest" label="copy" />
      <CopyButton value="madhvaniparth2@gmail.com" />
    </div>
  );
}

function TooltipDemo() {
  return (
    <TooltipProvider>
      <div className="flex items-center gap-1.5">
        {[
          { Icon: Bell, label: "Notifications", note: "⌘ + N" },
          { Icon: Settings2, label: "Settings", note: "⌘ + ," },
          { Icon: Keyboard, label: "Shortcuts", note: "Press ?" },
          { Icon: FiGithub, label: "Repository", note: "Opens GitHub" },
        ].map(({ Icon, label, note }) => (
          <Tooltip key={label} label={label} description={note}>
            <button
              type="button"
              aria-label={label}
              className="grid h-9 w-9 place-items-center rounded-md border border-line bg-surface text-muted transition-[transform,background-color,color] duration-fast ease-out hover:bg-surface-hover hover:text-fg active:scale-[0.94]"
            >
              <Icon size={15} />
            </button>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}

const RANGES = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
] as const;

function SegmentedDemo() {
  const [range, setRange] = useState<(typeof RANGES)[number]["value"]>("30d");
  const leads = { "7d": 148, "30d": 1206, "90d": 4318 }[range];

  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl
        options={RANGES}
        value={range}
        onChange={setRange}
        aria-label="Date range"
      />
      <p className="title text-[30px] text-fg">
        <AnimatedNumber value={leads} />
        <span className="ml-2 align-middle text-[13px] font-normal text-dim">
          ranked leads
        </span>
      </p>
    </div>
  );
}

function NumberDemo() {
  const [n, setN] = useState(1206);
  return (
    <div className="flex flex-wrap items-center gap-4">
      <p className="title text-[30px] text-fg">
        <AnimatedNumber value={n} prefix="$" />
      </p>
      <div className="flex gap-1.5">
        {[-7, 1, 94].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setN((v) => Math.max(0, v + d))}
            className="h-8 rounded-md border border-line bg-surface px-2.5 font-mono text-[12px] text-muted transition-[transform,background-color,color] duration-fast ease-out hover:bg-surface-hover hover:text-fg active:scale-[0.95]"
          >
            {d > 0 ? `+${d}` : d}
          </button>
        ))}
      </div>
    </div>
  );
}

function ThemeDemo() {
  return (
    <div className="flex items-center gap-3">
      <ThemeToggle />
      <span className="text-[13px] text-dim">switches the whole page</span>
    </div>
  );
}

function HoldDemo() {
  const [count, setCount] = useState(3);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <HoldToConfirm onConfirm={() => setCount((c) => Math.max(0, c - 1))}>
        <span className="inline-flex items-center gap-1.5">
          <Trash2 size={13} /> hold to delete
        </span>
      </HoldToConfirm>
      <span className="text-[13px] text-dim">
        <AnimatedNumber value={count} /> remaining
      </span>
    </div>
  );
}

function SheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={(e) => {
          e.currentTarget.focus();
          setOpen(true);
        }}
        className="h-9 rounded-md border border-line bg-surface px-3.5 text-[13px] font-medium text-muted transition-[transform,background-color,color] duration-fast ease-out hover:bg-surface-hover hover:text-fg active:scale-[0.97]"
      >
        Open sheet
      </button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        onOpen={() => setOpen(true)}
        title="Drag me"
      >
        <h3 className="title text-[17px] lower">drag the handle</h3>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          Flick it down fast and it goes, even from near the top, because the
          release velocity is projected forward to decide where it would have
          landed. Drag it slowly to halfway and let go, and it springs back. Try
          grabbing it again while it is closing.
        </p>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">
          Pull up past the top and it resists instead of stopping dead.
        </p>
      </Sheet>
    </div>
  );
}

function SpotlightDemo() {
  return (
    <SpotlightCard className="max-w-sm p-5">
      <p className="label mb-2">Card</p>
      <p className="title text-[16px] lower">move your pointer across this</p>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">
        The glow lags very slightly behind the pointer, on a spring, with X and
        Y on independent springs so diagonals do not cut the corner.
      </p>
    </SpotlightCard>
  );
}

function MarqueeDemo() {
  return (
    <Marquee speed={26}>
      {[
        "Django",
        "React 19",
        "Expo",
        "Celery",
        "Postgres",
        "Workers",
        "R2",
        "SSE",
      ].map((t) => (
        <span
          key={t}
          className="rounded-md border border-line bg-surface px-3 py-1.5 font-mono text-[12px] text-muted"
        >
          {t}
        </span>
      ))}
    </Marquee>
  );
}

function SquircleDemo() {
  return (
    <div className="flex flex-wrap items-end gap-5">
      {[2, 4.5, 12].map((n) => (
        <div key={n}>
          <Squircle n={n} className="h-14 w-14 bg-accent" />
          <p className="mono mt-2 text-[10px] text-dim">n = {n}</p>
        </div>
      ))}
      <div>
        <span className="block h-14 w-14 rounded-[16px] bg-line-strong" />
        <p className="mono mt-2 text-[10px] text-dim">rounded rect</p>
      </div>
    </div>
  );
}

function CommandDemo() {
  const [picked, setPicked] = useState<string | null>(null);
  const items = ["Home", "Work", "Crafts", "Colophon", "Résumé"].map(
    (label) => ({
      id: label,
      group: "Pages",
      label,
      onSelect: () => setPicked(label),
    }),
  );
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* The site's own menu already answers the shortcut on this page. */}
      <CommandMenu items={items} shortcut={false} />
      <span
        role="status"
        className="flex items-center gap-1.5 text-[13px] text-dim"
      >
        {picked ? `You picked ${picked}` : "Open it, then type a letter"}
      </span>
    </div>
  );
}

function RevealDemo() {
  return (
    <div className="max-h-[150px] overflow-y-auto rounded-md border border-line bg-bg-subtle p-3">
      <p className="mb-3 text-[12px] text-dim">scroll this box</p>
      <div className="h-[130px]" />
      {["fires once", "then disconnects", "visible without JS"].map((t, i) => (
        <Reveal key={t} index={i} className="mb-2">
          <p className="rounded-md border border-line bg-surface px-3 py-2 text-[13px] text-muted">
            {t}
          </p>
        </Reveal>
      ))}
    </div>
  );
}

function FrameDemo() {
  return (
    <BrowserFrame
      src="/shots/snapcount.png"
      alt="SnapCount home page"
      url="snapcount.app"
      className="max-w-sm"
    />
  );
}

function StatusDemo() {
  return (
    <div className="flex flex-wrap gap-2">
      <StatusPill tone="live">Live</StatusPill>
      <StatusPill tone="accent">In review</StatusPill>
      <StatusPill>Archived</StatusPill>
    </div>
  );
}

/* ------------------------------------------------------------------------- */

const registry: Record<string, React.ComponentType> = {
  "spinning-top": TopDemo,
  "token-bucket": BucketDemo,
  ember: EmberDemo,
  "domino-delete": DominoDemo,
  "crumb-trail": CrumbsDemo,
  "shared-count": SharedCount,
  "review-queue": ReviewDemo,
  "lead-table": LeadDemo,
  "copy-button": CopyDemo,
  tooltip: TooltipDemo,
  "segmented-control": SegmentedDemo,
  "animated-number": NumberDemo,
  "hold-to-confirm": HoldDemo,
  sheet: SheetDemo,
  "spotlight-card": SpotlightDemo,
  marquee: MarqueeDemo,
  "status-pill": StatusDemo,
  squircle: SquircleDemo,
  "command-menu": CommandDemo,
  reveal: RevealDemo,
  "browser-frame": FrameDemo,
  "theme-toggle": ThemeDemo,
  "undo-chip": UndoDemo,
  "count-field": CountFieldDemo,
  "reason-button": ReasonDemo,
  "middle-truncate": TruncateDemo,
};

/**
 * Renders one live demo by id. Keyed rather than passed as a prop so the
 * metadata in `data/crafts.ts` stays plain data and server components can read
 * it without crossing the client boundary.
 */
export default function CraftDemo({ id }: { id: string }) {
  const Demo = registry[id];
  return Demo ? <Demo /> : null;
}
