import Image from "next/image";
import Link from "next/link";
import { products, type Product } from "../../data/products";
import { cn } from "../../lib/cn";
import { Squircle } from "../craft/squircle";

/**
 * A product's picture: its screen, or its home page, or its icon for one with
 * neither. Never a stand-in drawing of an interface.
 */
function Picture({ product: { cover, shot, icon } }: { product: Product }) {
  const src = cover ?? shot;
  if (src) {
    return (
      <Image
        src={src}
        alt=""
        fill
        sizes="(max-width: 1024px) 50vw, 260px"
        className={cn("object-cover", !cover && "object-left-top")}
      />
    );
  }
  return icon ? (
    <Squircle as="span" className="relative block h-16 w-16 lg:h-20 lg:w-20">
      <Image src={icon} alt="" fill sizes="80px" className="object-cover" />
    </Squircle>
  ) : null;
}

/** The other products, at the end of a write-up. Four of them, so they always fill the row. */
export default function OtherWork({ current }: { current: string }) {
  return (
    <nav aria-label="Other work" className="mt-20 border-t border-line pt-8">
      <p className="label mb-5">Other work</p>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-7 lg:grid-cols-4">
        {products
          .filter((p) => p.slug !== current)
          .map((p) => (
            <li key={p.slug}>
              <Link
                href={`/work/${p.slug}`}
                className="group block active:scale-[0.99] motion-safe:transition-transform motion-safe:duration-fast motion-safe:ease-out"
              >
                <span className="tone-plain relative grid aspect-[16/10] place-items-center overflow-hidden rounded-lg">
                  <Picture product={p} />
                </span>
                <span className="title mt-3 block text-[15px] lower underline decoration-transparent underline-offset-4 transition-colors duration-fast ease-out group-hover:decoration-accent">
                  {p.name}
                </span>
                <span className="mt-0.5 block text-[13px] leading-snug text-muted">
                  {p.kind}
                </span>
              </Link>
            </li>
          ))}
      </ul>
    </nav>
  );
}
