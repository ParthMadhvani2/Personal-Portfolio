import { cn } from "../../lib/cn";

type Props = {
  children: string;
  /** Longest ending to keep, in characters. */
  tail?: number;
  className?: string;
};

/**
 * Truncates in the middle, in CSS alone.
 *
 * End truncation assumes the start of a string is the interesting part. File
 * names, workspaces and branches share a prefix, so cutting the end turns a
 * list of different things into a list of identical ones.
 *
 * The text is split in two. The head shrinks and takes the ellipsis; the tail
 * refuses to shrink. The browser does the measuring, so there is no resize
 * observer and nothing to recompute when the column changes width.
 *
 * An ending that would start halfway through a word starts at the next one
 * instead, so "Enterprise, North" keeps "North" and not "ise, North".
 *
 * Screen readers get the whole string once. The two halves are hidden from
 * them, or a name would be read out with a pause in the middle.
 */
export function MiddleTruncate({ children, tail = 8, className }: Props) {
  const chars = Array.from(children);
  const cut = wordStart(chars, Math.max(chars.length - tail, 0));
  const head = chars.slice(0, cut).join("");
  const end = chars.slice(cut).join("");

  return (
    <span
      title={children}
      className={cn("flex min-w-0 max-w-full whitespace-pre", className)}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden className="min-w-0 truncate">
        {head}
      </span>
      <span aria-hidden className="shrink-0">
        {end}
      </span>
    </span>
  );
}

/** Moves a mid-word cut forward to the next space, if a word follows it. */
function wordStart(chars: string[], cut: number) {
  if (cut === 0 || chars[cut] === " " || chars[cut - 1] === " ") return cut;
  const space = chars.indexOf(" ", cut);
  return space === -1 || space === chars.length - 1 ? cut : space;
}

export default MiddleTruncate;
