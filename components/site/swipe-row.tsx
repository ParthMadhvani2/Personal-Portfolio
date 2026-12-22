"use client";

/**
 * A row that scrolls sideways, as a list.
 *
 * Browsers do not scroll to a focused link that is already partly on screen,
 * so without this, tabbing lands on the picture that is cut off at the edge.
 * Only keyboard focus moves the row; a tap or a click leaves it where it is.
 */
export default function SwipeRow({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <ul
      className={className}
      onFocus={(e) => {
        if (!e.target.matches(":focus-visible")) return;
        e.target
          .closest("li")
          ?.scrollIntoView({ block: "nearest", inline: "start" });
      }}
    >
      {children}
    </ul>
  );
}
