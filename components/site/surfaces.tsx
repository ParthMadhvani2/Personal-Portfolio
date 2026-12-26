"use client";

import { useRef, useState } from "react";
import {
  ChevronDown,
  Database,
  Globe,
  Layers,
  PanelsTopLeft,
  ShieldCheck,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { cn } from "../../lib/cn";
import { useInView } from "../craft/use-in-view";
import Section from "./section";
import {
  ApiPicture,
  BillingPicture,
  JobsPicture,
  MarketingPicture,
  MobilePicture,
  WebPicture,
} from "./surface-pictures";

type Layer = {
  id: string;
  name: string;
  icon: LucideIcon;
  /** What the picture shows, short enough to sit beside the name. */
  shows: string;
  picture: () => React.ReactNode;
  tone: string;
  /** What actually gets built at this layer. */
  detail: string;
  stack: string[];
  /** Where the work usually stops for people who only do part of the stack. */
  note?: string;
};

const layers: Layer[] = [
  {
    id: "marketing",
    name: "Marketing site",
    icon: Globe,
    shows: "A page for each kind of customer",
    picture: MarketingPicture,
    tone: "tone-amber",
    detail:
      "The page the product launches behind. Programmatic landing pages per vertical, a sitemap generated from the routes, free standalone tools as the top of funnel, and copy written to be read rather than to hit a keyword.",
    stack: ["Astro", "TanStack Start", "Structured data"],
    note: "Usually handed to a contractor. It is the first thing a buyer sees.",
  },
  {
    id: "web",
    name: "Web app",
    icon: PanelsTopLeft,
    shows: "Every state designed",
    picture: WebPicture,
    tone: "tone-blue",
    detail:
      "Server-rendered at the edge, with a token-based design system underneath so a colour or radius changes in one place. Empty states, loading states and error states are designed, not discovered in QA.",
    stack: ["React 19", "TanStack Start", "Tailwind v4", "Radix", "Zod"],
  },
  {
    id: "mobile",
    name: "Mobile app",
    icon: Smartphone,
    shows: "One codebase, two phones",
    picture: MobilePicture,
    tone: "tone-orange",
    detail:
      "One Expo codebase for iPhone and Android, with real-time sync and haptics. Accessibility hooks are read on mount, so Reduce Motion and Reduce Transparency actually change what renders.",
    stack: ["Expo 58", "React Native 0.88", "MMKV", "expo-haptics", "EAS"],
  },
  {
    id: "api",
    name: "API",
    icon: Database,
    shows: "Reads only the rows it needs",
    picture: ApiPicture,
    tone: "tone-violet",
    detail:
      "Django and DRF, or Express where the workload is streaming. Idempotent webhook handlers, soft deletes, and indexes designed against the queries that actually run rather than added after the first slow page.",
    stack: ["Django 5", "DRF", "Express", "SSE", "PostgreSQL"],
  },
  {
    id: "jobs",
    name: "Background work",
    icon: Layers,
    shows: "Runs without anyone pressing a button",
    picture: JobsPicture,
    tone: "tone-amber",
    detail:
      "Scheduled scrapes, LLM classification over every new row, and email. Queued through Celery on Redis, with prompts costed per row because this runs continuously, not on a button press.",
    stack: ["Celery", "Redis", "OpenAI", "Apify", "Sequenzy"],
  },
  {
    id: "billing",
    name: "Billing and auth",
    icon: ShieldCheck,
    shows: "Checked before a plan starts",
    picture: BillingPicture,
    tone: "tone-blue",
    detail:
      "Multi-tier subscriptions with signature-verified webhooks, JWT cookies with refresh rotation, Google OAuth, and Fernet-encrypted storage for third-party tokens.",
    stack: ["Dodo Payments", "JWT", "Google OAuth", "Fernet"],
    note: "The layer where a quiet bug costs real money.",
  },
];

/** Room for the top bar when a card has to be scrolled back into view. */
const TOP = 76;

/**
 * A stack of cards with one always open.
 *
 * The open card is a little wider and lifted, so the closed ones read as the
 * rest of the pile. One closes on the same curve the other opens on, so the
 * height of the stack holds and the page underneath does not jump.
 */
export default function Surfaces() {
  const [active, setActive] = useState(layers[0].id);
  // How many times each card has been opened. It keys the picture, so opening a
  // card again plays it from the start.
  const [opened, setOpened] = useState<Record<string, number>>({});
  const [stack, { armed, inView }] = useInView<HTMLUListElement>(-220);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function open(i: number) {
    const from = layers.findIndex((l) => l.id === active);
    if (i === from) return;

    // Closing a card above moves this one up by that card's height. On a phone
    // that can carry the card you just tapped off the top of the screen.
    const closing = document.getElementById(`surface-${active}`);
    const button = buttons.current[i];
    if (i > from && closing && button) {
      const top = button.getBoundingClientRect().top - closing.offsetHeight;
      if (top < TOP) window.scrollBy({ top: top - TOP, behavior: "smooth" });
    }

    const { id } = layers[i];
    setActive(id);
    setOpened((o) => ({ ...o, [id]: (o[id] ?? 0) + 1 }));
  }

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const last = layers.length - 1;
    const next = {
      ArrowDown: i === last ? 0 : i + 1,
      ArrowUp: i === 0 ? last : i - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    buttons.current[next]?.focus();
  }

  /** The first picture waits for the reader. The others play when opened. */
  function play(id: string) {
    if (opened[id]) return "running";
    if (id === layers[0].id && armed) return inView ? "running" : "paused";
    return undefined;
  }

  return (
    <Section
      title="the whole surface, not one layer of it"
      intro={
        <>
          A product is not the API. Pick a layer and see what owning it actually
          means.
        </>
      }
    >
      <ul ref={stack} className="space-y-2 [overflow-anchor:none]">
        {layers.map((l, i) => {
          const selected = l.id === active;
          const Icon = l.icon;
          const Picture = l.picture;
          return (
            <li
              key={l.id}
              className={cn(
                "rounded-lg border border-line bg-surface",
                "transition-[margin,box-shadow] duration-[360ms] ease-drawer",
                selected ? "mx-0 shadow-md" : "mx-2 sm:mx-5",
              )}
            >
              <h3>
                <button
                  ref={(el) => {
                    buttons.current[i] = el;
                  }}
                  id={`surface-button-${l.id}`}
                  type="button"
                  aria-expanded={selected}
                  aria-controls={`surface-${l.id}`}
                  // One card is always open, so the open one cannot be closed.
                  aria-disabled={selected || undefined}
                  onClick={() => open(i)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className={cn(
                    "group flex min-h-[56px] w-full items-center gap-3 rounded-[13px] px-3 text-left sm:px-4",
                    "transition-[background-color,transform] duration-fast ease-out",
                    selected
                      ? "cursor-default"
                      : "hover:bg-surface-hover active:scale-[0.99]",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-8 w-8 shrink-0 place-items-center rounded-md transition-colors duration-slow ease-out",
                      selected
                        ? cn(l.tone, "text-fg")
                        : "bg-bg-subtle text-dim",
                    )}
                  >
                    <Icon size={16} aria-hidden />
                  </span>
                  <span
                    className={cn(
                      "title text-[15px] transition-colors duration-slow ease-out",
                      selected ? "text-fg" : "text-muted group-hover:text-fg",
                    )}
                  >
                    {l.name}
                  </span>
                  <span className="ml-auto hidden text-[13px] text-dim sm:block">
                    {l.shows}
                  </span>
                  <ChevronDown
                    size={16}
                    aria-hidden
                    className={cn(
                      "ml-auto shrink-0 text-dim transition-[transform,opacity] duration-slow ease-out sm:ml-0",
                      selected && "rotate-180 opacity-40",
                    )}
                  />
                </button>
              </h3>

              <div
                id={`surface-${l.id}`}
                role="region"
                // Not `visibility`: under reduced motion every element gets a
                // tiny transition, and an inherited one lands a level a frame.
                inert={!selected}
                aria-labelledby={`surface-button-${l.id}`}
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-[360ms] ease-drawer",
                  selected
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="min-h-0 overflow-hidden">
                  <div className="grid gap-5 p-2 pt-0 sm:p-3 sm:pt-0 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-8">
                    <div
                      key={opened[l.id] ?? 0}
                      aria-hidden
                      data-play={play(l.id)}
                      className={cn(
                        "grid h-[288px] place-items-center rounded-md px-4 md:h-[324px]",
                        l.tone,
                      )}
                    >
                      <div className="grid w-full place-items-center md:w-[90%] md:scale-110">
                        <Picture />
                      </div>
                    </div>
                    <div className="px-2 pb-4 md:self-center md:py-4 md:pl-0 md:pr-6">
                      <p className="text-[15px] leading-relaxed text-muted">
                        {l.detail}
                      </p>
                      {l.note ? (
                        <p className="mt-3 text-[13px] leading-relaxed text-dim">
                          {l.note}
                        </p>
                      ) : null}
                      <ul className="mt-5 flex flex-wrap gap-1.5">
                        {l.stack.map((s) => (
                          <li
                            key={s}
                            className="rounded-sm border border-line bg-bg-subtle px-2 py-1 font-mono text-[11px] text-muted"
                          >
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
