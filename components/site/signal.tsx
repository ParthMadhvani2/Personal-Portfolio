import {
  launchedCount,
  organicClicks,
  shippedCount,
} from "../../data/products";
import { AnimatedNumber } from "../craft/animated-number";

const signal: { value: number; suffix?: string; label: string }[] = [
  { value: shippedCount, label: "products shipped" },
  { value: launchedCount, label: "launched on Product Hunt in 2026" },
  {
    value: organicClicks,
    label: "organic search clicks, Sep to Dec 2026",
  },
];

/** Three numbers that back up the work above them. */
export default function Signal() {
  return (
    <div className="mx-auto max-w-content px-4 pb-14 sm:px-6 sm:pb-20">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3">
        {signal.map((s, i) => (
          <div
            key={s.label}
            className={`flex flex-col bg-surface px-4 py-5 sm:px-5 ${i === 2 ? "col-span-2 sm:col-span-1" : ""}`}
          >
            <dt className="mt-1 text-[13px] text-dim">{s.label}</dt>
            <dd className="figure order-first text-[30px] leading-none text-fg">
              <AnimatedNumber value={s.value} suffix={s.suffix} countUp />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
