import { useId } from "react";
import { Check, X } from "lucide-react";
import type { Comparison } from "../../data/crafts";
import { cn } from "../../lib/cn";

export type Props = { text: Comparison };

export const button =
  "min-h-[44px] rounded-md border border-line bg-surface px-4 text-[14px] font-medium text-fg transition-[transform,background-color] duration-fast ease-out hover:bg-surface-hover active:scale-[0.97]";

/**
 * The usual way and this way, next to each other.
 *
 * Both sides really run. Where one control can drive the two of them it does,
 * so the only thing that differs is the thing being shown.
 */
export function Sides({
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
