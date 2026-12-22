import Image from "next/image";
import Link from "next/link";
import { products, stepId, type Product } from "../../data/products";
import { cn } from "../../lib/cn";
import { Squircle } from "../craft/squircle";
import { StatusPill } from "../craft/status-pill";
import { Experiments, ProductLinks } from "./products";
import SwipeRow from "./swipe-row";

const pictured = products.filter((p) => p.build.some((b) => b.screen));
const rest = products.filter((p) => !pictured.includes(p));

const lift =
  "group active:scale-[0.99] motion-safe:transition-transform motion-safe:duration-fast motion-safe:ease-out";
const caption =
  "underline decoration-transparent underline-offset-4 transition-colors duration-fast ease-out group-hover:decoration-accent";

function Icon({ src, className }: { src?: string; className: string }) {
  return src ? (
    <Squircle as="span" className={cn("relative block shrink-0", className)}>
      <Image src={src} alt="" fill sizes="80px" className="object-cover" />
    </Squircle>
  ) : null;
}

/**
 * The first four screens of one product. Each opens the step of the write-up
 * it shows, and the write-up has the rest.
 *
 * On a wide page the first is large and the others stack beside it, and that
 * stack sets the height. Below lg it is a row to swipe.
 */
function Screens({ product: p }: { product: Product }) {
  const steps = p.build
    .flatMap(({ title, screen }) =>
      screen ? [{ title, src: screen.src }] : [],
    )
    .slice(0, 4);
  return (
    // The padding leaves room for the focus ring, which the scroll would clip.
    <SwipeRow className="no-scrollbar -mx-4 mt-5 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 py-1 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-[minmax(0,3.6fr)_minmax(0,1fr)] lg:gap-4 lg:overflow-visible lg:px-0">
      {steps.map((s, i) => (
        <li
          key={s.title}
          className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-auto"
          style={i === 0 ? { gridRow: `span ${steps.length - 1}` } : undefined}
        >
          <Link
            href={`/work/${p.slug}#${stepId(s.title)}`}
            aria-label={`${p.name}: ${s.title}`}
            className={cn("flex h-full flex-col rounded-lg", lift)}
          >
            <span
              className={cn(
                "relative block aspect-[16/10] overflow-hidden rounded-lg",
                i === 0 && "lg:aspect-auto lg:flex-1",
              )}
            >
              <Image
                src={s.src}
                alt=""
                fill
                sizes={`(max-width: 640px) 82vw, (max-width: 1024px) 46vw, ${i === 0 ? 830 : 230}px`}
                className="object-cover"
              />
            </span>
            <span className="mt-2 text-[13px] leading-snug text-muted">
              <span className={caption}>{s.title}</span>
            </span>
          </Link>
        </li>
      ))}
    </SwipeRow>
  );
}

/** The work page: every product, with its screens. */
export default function WorkList() {
  return (
    <>
      <ul className="mt-12 space-y-16 sm:mt-16 sm:space-y-24">
        {pictured.map((p) => (
          <li key={p.slug}>
            <div className="grid gap-x-10 gap-y-3 md:grid-cols-2 md:items-center">
              <div className="flex items-center gap-3.5 sm:gap-4">
                <Icon src={p.icon} className="h-12 w-12 sm:h-14 sm:w-14" />
                <div>
                  <h2 className="display display-section text-[26px] lower sm:text-[34px]">
                    {p.name}
                  </h2>
                  <p className="mt-1 text-[14px] text-dim">{p.kind}</p>
                </div>
              </div>
              <div>
                <p className="text-[15px] leading-relaxed text-muted">
                  {p.summary}
                </p>
                <ProductLinks product={p} />
              </div>
            </div>
            <Screens product={p} />
          </li>
        ))}
      </ul>

      <ul className="mt-16 grid gap-x-4 gap-y-10 sm:mt-24 sm:grid-cols-2">
        {rest.map((p) => (
          <li key={p.slug} className="flex flex-col">
            <Link
              href={`/work/${p.slug}`}
              aria-hidden
              tabIndex={-1}
              className={cn(
                "tone-plain relative grid aspect-[16/10] place-items-center overflow-hidden rounded-lg",
                lift,
              )}
            >
              {p.shot ? (
                <Image
                  src={p.shot}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, 530px"
                  className="object-cover object-left-top"
                />
              ) : (
                <Icon src={p.icon} className="h-20 w-20" />
              )}
            </Link>
            <div className="mt-5 flex min-h-[28px] items-center gap-3">
              <h2 className="display display-section text-[22px] lower">
                {p.name}
              </h2>
              {p.status !== "live" ? <StatusPill>{p.status}</StatusPill> : null}
            </div>
            <p className="mt-1.5 text-[15px] leading-relaxed text-muted">
              {p.summary}
            </p>
            <ProductLinks product={p} />
          </li>
        ))}
      </ul>

      <Experiments className="mt-16 sm:mt-24" />
    </>
  );
}
