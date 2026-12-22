import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { site } from "../../data/site";
import { liveCount, shippedCount, spell } from "../../data/products";
import { roles } from "../../data/experience";
import { StatusPill } from "../craft/status-pill";
import ProductScreens from "./product-screens";

export default function Hero() {
  return (
    <section className="mx-auto max-w-content px-4 pb-4 pt-10 sm:px-6 sm:pt-16">
      <div className="flex items-center gap-4 sm:gap-6">
        <div
          className="rise relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-lg bg-bg-subtle outline outline-1 -outline-offset-1 outline-line sm:h-[104px] sm:w-[104px]"
          style={{ ["--i" as string]: 0 }}
        >
          <Image
            src="/media/profile.jpg"
            alt={`${site.name}, ${site.role}`}
            fill
            sizes="104px"
            className="object-cover object-top"
            priority
          />
        </div>
        <h1 className="display min-w-0 text-[clamp(2.25rem,9.4vw,6rem)] lower">
          <span className="line-mask">
            <span style={{ ["--i" as string]: 1 }}>{site.name}</span>
          </span>
        </h1>
      </div>

      <div className="mt-10 grid gap-12 sm:mt-14 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-20">
        <div>
          <p className="text-balance text-[clamp(1.5rem,3.6vw,2.1rem)] leading-[1.12] text-fg">
            <span className="line-mask">
              <span className="editorial" style={{ ["--i" as string]: 2 }}>
                {site.tagline}
              </span>
            </span>
          </p>

          <div className="rise mt-5" style={{ ["--i" as string]: 3 }}>
            <p className="prose-body">
              Product engineer. I take products from idea to launch at{" "}
              <a
                href={site.employer.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-fg underline decoration-line underline-offset-4 transition-colors duration-fast ease-out hover:decoration-accent"
              >
                {site.employer.name}
              </a>
              : features, design, code, marketing and social.
            </p>
          </div>

          <div
            className="rise mt-7 flex flex-wrap items-center gap-3"
            style={{ ["--i" as string]: 4 }}
          >
            <a
              href={site.calendar}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-md bg-fg px-4 text-[14px] font-semibold text-bg shadow-sm transition-[transform,opacity] duration-fast ease-out hover:opacity-90 active:scale-[0.97]"
            >
              <CalendarDays size={15} strokeWidth={2.2} />
              Book a 30-min call
            </a>
            <a
              href={site.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-11 items-center gap-1 rounded-md border border-line bg-surface px-4 text-[14px] font-medium text-muted transition-[transform,color,background-color] duration-fast ease-out hover:bg-surface-hover hover:text-fg active:scale-[0.97]"
            >
              Résumé
              <ArrowUpRight
                size={14}
                className="transition-transform duration-fast ease-out group-hover:-translate-y-px group-hover:translate-x-px"
              />
            </a>
          </div>
        </div>

        <div className="rise" style={{ ["--i" as string]: 3 }}>
          <StatusPill tone="live">Available · {site.location}</StatusPill>
          <ul className="mt-4">
            {roles.map((r) => (
              <li
                key={r.org}
                className="flex items-baseline gap-3 border-b border-line py-2.5 text-[14px] last:border-b-0"
              >
                <span className="w-10 shrink-0 text-dim tnum">
                  {r.start.slice(-4)}
                </span>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-fg underline decoration-transparent underline-offset-4 transition-colors duration-fast ease-out hover:decoration-accent"
                >
                  {r.org}
                </a>
                <span className="ml-auto text-right text-muted">
                  {r.shortTitle}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-14">
        <div className="mb-3 flex items-center justify-between gap-4 text-[14px]">
          <p className="text-muted">
            {spell(shippedCount)[0].toUpperCase() +
              spell(shippedCount).slice(1)}{" "}
            products shipped, {spell(liveCount)} live
          </p>
          <Link
            href="/work"
            className="inline-flex min-h-[32px] shrink-0 items-center font-medium text-fg underline decoration-fg/30 underline-offset-4 transition-colors duration-fast ease-out hover:decoration-accent"
          >
            See all {spell(shippedCount)}
          </Link>
        </div>
        <ProductScreens />
      </div>
    </section>
  );
}
