"use client";

import { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "../../lib/cn";

type Props = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  className?: string;
};

const step =
  "grid w-11 place-items-center text-muted transition-colors duration-fast ease-out hover:bg-surface-hover hover:text-fg disabled:pointer-events-none disabled:opacity-35";

/**
 * A number you can step or type, that never corrects you mid-keystroke.
 *
 * Clamping on every change is what makes number boxes fight back: clear the
 * field to type 12 and it snaps to 1, so you end up with 112. Here the draft
 * is whatever you typed. The value follows it only while it is valid, and the
 * box tidies up when you leave or press Enter.
 *
 * It is a text input with a numeric keypad. `type="number"` changes the value
 * when you scroll the page over it.
 */
export function CountField({
  label,
  value,
  onChange,
  min = 1,
  max = 99,
  className,
}: Props) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  const commit = () => {
    if (draft) onChange(clamp(Number(draft)));
    setDraft(null);
  };

  const nudge = (by: number) => {
    setDraft(null);
    onChange(clamp(value + by));
  };

  return (
    <div className={cn("inline-grid gap-1.5", className)}>
      <label htmlFor={id} className="text-[13px] text-muted">
        {label}
      </label>
      <div className="inline-flex h-11 overflow-hidden rounded-md border border-line bg-surface">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          disabled={value <= min}
          onClick={() => nudge(-1)}
          className={step}
        >
          <Minus size={15} />
        </button>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={draft ?? String(value)}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const next = e.target.value.replace(/\D/g, "").slice(0, 6);
            setDraft(next);
            const n = Number(next);
            if (next && n >= min && n <= max) onChange(n);
          }}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              nudge(e.key === "ArrowUp" ? 1 : -1);
            }
          }}
          className="w-14 border-x border-line bg-transparent text-center text-[16px] font-medium tabular-nums text-fg"
        />
        <button
          type="button"
          aria-label={`Increase ${label}`}
          disabled={value >= max}
          onClick={() => nudge(1)}
          className={step}
        >
          <Plus size={15} />
        </button>
      </div>
    </div>
  );
}

export default CountField;
