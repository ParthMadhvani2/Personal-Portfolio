"use client";

import { useId, useState } from "react";
import { cn } from "../../lib/cn";

type Props = {
  children: React.ReactNode;
  onPress: () => void;
  /** Why the action is unavailable. Set it and the button refuses. */
  reason?: string;
  className?: string;
};

/**
 * A button that can refuse, and says why when it does.
 *
 * `disabled` removes a button from the tab order and swallows the press, so
 * the one person who needs an explanation is the one who cannot get it. This
 * uses `aria-disabled` instead: still focusable, still pressable, and a press
 * answers with the reason.
 *
 * The reason keeps its row reserved while hidden, so nothing below it moves.
 * It clears itself the moment the action becomes available again.
 */
export function ReasonButton({ children, onPress, reason, className }: Props) {
  const id = useId();
  const [asked, setAsked] = useState(false);
  const blocked = Boolean(reason);
  const showing = blocked && asked;

  return (
    <div className="inline-flex max-w-full flex-col items-start gap-1.5">
      <button
        type="button"
        aria-disabled={blocked || undefined}
        aria-describedby={blocked ? id : undefined}
        onClick={() => {
          if (blocked) return setAsked(true);
          setAsked(false);
          onPress();
        }}
        onBlur={() => setAsked(false)}
        className={cn(
          "min-h-[36px] rounded-md border border-line bg-surface px-3.5 text-[13px] font-medium",
          "transition-[transform,background-color,color] duration-fast ease-out",
          blocked
            ? "cursor-not-allowed text-dim"
            : "text-fg hover:bg-surface-hover active:scale-[0.97]",
          className,
        )}
      >
        {children}
      </button>
      <span
        id={id}
        role="status"
        className={cn(
          "min-h-[18px] text-[12px] leading-[18px] text-muted transition-[opacity,transform] duration-fast ease-out",
          showing ? "opacity-100" : "-translate-y-0.5 opacity-0",
        )}
      >
        {/* Empty until asked, so the live region announces it on the press. */}
        {showing ? reason : ""}
      </span>
    </div>
  );
}

export default ReasonButton;
