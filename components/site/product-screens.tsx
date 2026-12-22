import Image from "next/image";
import Link from "next/link";
import { products, type Product } from "../../data/products";
import { Squircle } from "../craft/squircle";
import SwipeRow from "./swipe-row";

type CoveredProduct = Product & { cover: string; icon: string };

const covered = products.filter((p): p is CoveredProduct =>
  Boolean(p.cover && p.icon),
);

/**
 * What he builds, on the first screen: one real screen per lead product.
 *
 * Below md it is a row to swipe. The next picture always shows at the edge, so
 * the row needs no arrows to say that there is more of it.
 */
export default function ProductScreens() {
  return (
    // Horizontal scrolling also clips vertically, so the padding leaves room
    // for the focus ring and the negative margin takes it back.
    <SwipeRow className="no-scrollbar -mx-4 -my-1 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 py-1 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0">
      {covered.map((p, i) => (
        <li
          key={p.slug}
          className="rise w-[80%] shrink-0 snap-start sm:w-[46%] md:w-auto"
          style={{ ["--i" as string]: 5 + i }}
        >
          <Link
            href={`/work/${p.slug}`}
            aria-label={`${p.name}: ${p.summary}`}
            className="group block active:scale-[0.99] motion-safe:transition-transform motion-safe:duration-fast motion-safe:ease-out"
          >
            <span className="relative block aspect-[16/10] overflow-hidden rounded-lg">
              <Image
                src={p.cover}
                alt=""
                fill
                loading="eager"
                sizes="(max-width: 640px) 80vw, (max-width: 768px) 46vw, 350px"
                className="object-cover"
              />
            </span>
            <span className="mt-3 flex items-center gap-2.5">
              <Squircle as="span" className="relative block h-7 w-7 shrink-0">
                <Image
                  src={p.icon}
                  alt=""
                  fill
                  sizes="28px"
                  className="object-cover"
                />
              </Squircle>
              <span className="title text-[15px] lower underline decoration-transparent underline-offset-4 transition-colors duration-fast ease-out group-hover:decoration-accent">
                {p.name}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </SwipeRow>
  );
}
