import { Check, CircleAlert, Inbox, Lock, RefreshCw } from "lucide-react";
import { cn } from "../../lib/cn";

/**
 * One small picture per layer of a product.
 *
 * Each is drawn in its finished state, so it reads without JavaScript and under
 * reduced motion. The `pic-*` classes in globals.css only say where a part
 * comes from, and they do nothing until an ancestor has `data-play`.
 */

/** When a part starts moving, in milliseconds after the picture does. */
const at = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

/** The pages at snapcount.app/for/. */
const uses = [
  "events",
  "runs",
  "retail",
  "faith",
  "nonprofits",
  "warehouses",
  "pallet-yards",
  "production",
];

export function MarketingPicture() {
  return (
    <div className="w-full max-w-[400px]">
      <p className="mono mx-auto w-fit rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] text-muted shadow-sm">
        snapcount.app/for/<span className="text-accent">events</span>
      </p>
      <ul className="mt-5 grid grid-cols-4 gap-x-2 gap-y-3 sm:gap-x-3">
        {uses.map((use, i) => (
          <li key={use} className="pic-in" style={at(120 + i * 90)}>
            <span className="block rounded-sm border border-line bg-surface p-1.5 shadow-sm sm:p-2">
              <span className="block h-1.5 w-4/5 rounded-full bg-fg/80" />
              <span className="mt-1.5 block h-1 rounded-full bg-line-strong" />
              <span className="mt-1 block h-1 w-3/4 rounded-full bg-line-strong" />
              <span className="mt-2 block h-2 w-1/2 rounded-full bg-accent" />
            </span>
            <span className="-mx-1 mt-1.5 block text-center text-[11px] leading-none text-muted">
              {use}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const states = ["Loading", "Empty", "Error", "Ready"] as const;

export function WebPicture() {
  return (
    <ul className="grid w-full max-w-[380px] grid-cols-2 gap-2.5 sm:gap-3">
      {states.map((state, i) => (
        <li
          key={state}
          className="relative h-[92px] rounded-md border border-line bg-surface p-3 shadow-sm sm:h-[104px]"
        >
          <span className="block text-[11px] leading-none text-dim">
            {state}
          </span>
          <span className="absolute inset-x-3 bottom-3 top-8">
            {/* All four start as the loading one, then settle in turn. */}
            <span
              className={cn(
                "absolute inset-0 space-y-2",
                state !== "Loading" && "pic-out opacity-0",
              )}
              style={at(200 + i * 320)}
            >
              <span className="block h-2 rounded-full bg-line" />
              <span className="block h-2 w-4/5 rounded-full bg-line" />
              <span className="block h-2 w-3/5 rounded-full bg-line" />
            </span>
            {state === "Loading" ? null : (
              <span
                className="pic-in absolute inset-0 block"
                style={at(280 + i * 320)}
              >
                <StateBody state={state} />
              </span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}

function StateBody({ state }: { state: "Empty" | "Error" | "Ready" }) {
  if (state === "Ready") {
    return (
      <span className="block space-y-2">
        {["w-3/5", "w-2/5", "w-1/2"].map((width) => (
          <span key={width} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-accent/30" />
            <span className={cn("h-1.5 rounded-full bg-fg/70", width)} />
          </span>
        ))}
      </span>
    );
  }
  const Icon = state === "Empty" ? Inbox : CircleAlert;
  return (
    <span className="block text-[12px] leading-tight text-fg">
      <span className="flex items-center gap-1.5">
        <Icon size={13} className="shrink-0 text-dim" />
        {state === "Empty" ? "No leads yet" : "Could not load"}
      </span>
      <span className="mt-2 inline-flex items-center gap-1 rounded-sm bg-fg px-2 py-1 text-[11px] leading-none text-bg">
        {state === "Error" ? <RefreshCw size={10} /> : null}
        {state === "Empty" ? "Add a post" : "Try again"}
      </span>
    </span>
  );
}

export function MobilePicture() {
  return (
    <div className="w-full max-w-[300px]">
      <p className="mono mx-auto w-fit rounded-sm border border-line bg-surface px-2.5 py-1.5 text-[12px] leading-none text-fg shadow-sm">
        counter.tsx
      </p>
      <svg
        viewBox="0 0 300 28"
        className="block w-full text-dim"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        {[
          "M150 0V8Q150 14 144 14H81Q75 14 75 20V28",
          "M150 0V8Q150 14 156 14H219Q225 14 225 20V28",
        ].map((d) => (
          <path
            key={d}
            d={d}
            pathLength={1}
            className="pic-draw"
            style={at(100)}
          />
        ))}
      </svg>
      <div className="grid grid-cols-2">
        <Phone name="iPhone" pressed />
        <Phone name="Android" />
      </div>
    </div>
  );
}

function Phone({ name, pressed }: { name: string; pressed?: boolean }) {
  // The tapped phone changes under the thumb, the other one a moment later.
  const changes = pressed ? 900 : 1150;
  return (
    <div
      className={cn(
        "mx-auto w-[112px] border border-line-strong bg-surface p-2 pb-3 text-center shadow-md",
        pressed ? "rounded-[22px]" : "rounded-[14px]",
      )}
    >
      <span
        className={cn(
          "mx-auto block rounded-full bg-fg",
          pressed ? "h-2 w-8" : "h-2 w-2",
        )}
      />
      <span className="mt-2 block text-[11px] leading-none text-dim">
        {name}
      </span>
      <span className="title relative mt-2 block text-[34px] leading-none text-fg tnum">
        <span
          className="pic-out absolute inset-0 opacity-0"
          style={at(changes)}
        >
          28
        </span>
        <span className="pic-in block" style={at(changes)}>
          29
        </span>
      </span>
      <span
        className={cn(
          "mt-3 grid h-8 place-items-center rounded-md bg-fg text-[16px] leading-none text-bg",
          pressed && "pic-press",
        )}
        style={at(760)}
      >
        +
      </span>
    </div>
  );
}

const ROWS = 80;
/** The rows the query is looking for. */
const matches = [23, 24, 57];

export function ApiPicture() {
  return (
    <div className="w-full max-w-[380px]">
      <p className="mono mx-auto w-fit rounded-sm border border-line bg-surface px-2.5 py-1.5 text-[12px] leading-none text-fg shadow-sm">
        <span className="text-accent">where</span> workspace = 7
      </p>
      <div className="mt-5 grid grid-cols-2 gap-4 sm:gap-6">
        <Table name="No index" />
        <Table name="Index" indexed />
      </div>
    </div>
  );
}

function Table({ name, indexed }: { name: string; indexed?: boolean }) {
  return (
    <div>
      <div className="grid grid-cols-10 gap-[3px] rounded-md border border-line bg-surface p-2 shadow-sm">
        {Array.from({ length: ROWS }, (_, i) => {
          const match = matches.includes(i);
          const read = match || !indexed;
          return (
            <span
              key={i}
              className={cn(
                "aspect-square rounded-[2px]",
                match ? "bg-accent" : read ? "bg-accent/30" : "bg-line",
                read && "pic-lit",
              )}
              style={
                read
                  ? at(indexed ? 200 + matches.indexOf(i) * 60 : 200 + i * 18)
                  : undefined
              }
            />
          );
        })}
      </div>
      <p className="mt-2.5 text-center text-[12px] leading-tight text-muted">
        <span className="block font-medium text-fg">{name}</span>
        reads {indexed ? matches.length : ROWS} rows
      </p>
    </div>
  );
}

const jobs = [
  { name: "Collect new posts", with: "Apify" },
  { name: "Classify every row", with: "OpenAI" },
  { name: "Send the email", with: "Sequenzy" },
];

export function JobsPicture() {
  return (
    <ol className="w-full max-w-[340px] space-y-2.5">
      {jobs.map((job, i) => {
        const starts = 200 + i * 520;
        return (
          <li
            key={job.name}
            className="rounded-md border border-line bg-surface p-3 shadow-sm"
          >
            <span className="flex items-center gap-2 text-[13px] leading-none text-fg">
              {job.name}
              <span className="ml-auto text-[12px] text-dim">{job.with}</span>
              <span
                className="pic-in grid h-4 w-4 place-items-center rounded-full bg-fg text-bg"
                style={at(starts + 420)}
              >
                <Check size={10} strokeWidth={3.5} />
              </span>
            </span>
            <span className="mt-2.5 block h-1.5 overflow-hidden rounded-full bg-line">
              <span
                className="pic-fill block h-full origin-left rounded-full bg-accent"
                style={at(starts)}
              />
            </span>
          </li>
        );
      })}
    </ol>
  );
}

const signature = ["9f2c", "41be", "a07d", "5e18"];

export function BillingPicture() {
  return (
    <div className="w-full max-w-[340px]">
      <div className="space-y-3 rounded-md border border-line bg-surface p-4 shadow-sm">
        {["Signature on the webhook", "Signature we work out"].map((label) => (
          <div key={label}>
            <p className="text-[12px] leading-none text-muted">{label}</p>
            <p className="mono mt-2 grid grid-cols-4 gap-1.5 text-[13px] leading-none text-fg">
              {signature.map((part, i) => (
                <span
                  key={part}
                  className="pic-match rounded-[4px] bg-live/20 py-1.5 text-center"
                  style={at(300 + i * 220)}
                >
                  {part}
                </span>
              ))}
            </p>
          </div>
        ))}
      </div>
      <p
        className="pic-in mx-auto mt-3 flex w-fit items-center gap-2 rounded-full bg-fg py-2 pl-3 pr-4 text-[13px] font-medium leading-none text-bg"
        style={at(1300)}
      >
        <Lock size={13} />
        They match, so the plan starts
      </p>
    </div>
  );
}
