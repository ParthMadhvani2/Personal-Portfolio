import { craftTone, type CraftMeta } from "../../data/crafts";
import { cn } from "../../lib/cn";
import CraftDemo from "./craft-demos";

/** One live component on its coloured ground. Shared by the tile and the page. */
export default function CraftStage({
  craft,
  className,
}: {
  craft: CraftMeta;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid place-items-center overflow-hidden px-5 py-8",
        craftTone(craft.id),
        className,
      )}
    >
      <div
        className={cn(
          "min-w-0 max-w-full",
          craft.fill && "w-full max-w-sm",
          craft.wide && "w-full max-w-lg",
        )}
      >
        <CraftDemo id={craft.id} />
      </div>
    </div>
  );
}
