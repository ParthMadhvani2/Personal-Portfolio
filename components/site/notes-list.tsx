"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { cn } from "../../lib/cn";
import { notes, noteHref, noteTags } from "../../data/notes";
import { products } from "../../data/products";
import { AnimatedNumber } from "../craft/animated-number";

const nameOf = (slug: string | null) =>
  products.find((p) => p.slug === slug)?.name ?? null;

export default function NotesList() {
  const [tag, setTag] = useState<string | null>(null);

  const shown = useMemo(
    () => (tag ? notes.filter((n) => n.tags.includes(tag)) : notes),
    [tag],
  );

  return (
    <>
      {/* Tags are the navigation, as in the collections this borrows from,
          but only the ones that exist, and the count updates so the filter
          never lies about how much is behind it. */}
      <div className="mt-8 flex flex-wrap items-center gap-1.5">
        <Chip active={tag === null} onClick={() => setTag(null)}>
          all
        </Chip>
        {noteTags.map((t) => (
          <Chip
            key={t}
            active={tag === t}
            onClick={() => setTag(tag === t ? null : t)}
          >
            {t}
          </Chip>
        ))}
        <p className="ml-auto text-[12px] text-dim tnum">
          <AnimatedNumber value={shown.length} /> of {notes.length}
        </p>
      </div>

      <ol className="mt-10 divide-y divide-line border-t border-line">
        {shown.map((note) => {
          const product = nameOf(note.from);
          return (
            <li key={note.n} id={`n${note.n}`} className="scroll-mt-20 py-8">
              {/* The picture column is there on every row, so the dates line up
                  whether or not a note has a picture. */}
              <div className="grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-7 md:grid-cols-[auto_minmax(0,1fr)_200px] lg:grid-cols-[auto_minmax(0,1fr)_260px]">
                {/* Numbered so the collection visibly accumulates. Numbers are
                    stable and never reused: they are the permalink, and the
                    #n anchors still work for links made before notes had
                    their own pages. */}
                <Link
                  href={noteHref(note)}
                  aria-label={`Note ${note.n} on its own page`}
                  className="mono pt-1 text-[12px] text-dim tnum transition-colors duration-fast ease-out hover:text-accent"
                >
                  {String(note.n).padStart(2, "0")}
                </Link>

                <div>
                  <h2 className="title text-[17px]">
                    <Link
                      href={noteHref(note)}
                      className="underline decoration-transparent underline-offset-4 transition-colors duration-fast ease-out hover:decoration-accent"
                    >
                      {note.title}
                    </Link>
                  </h2>
                  <p className="prose-body mt-2 text-[15px]">{note.body}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
                    {note.tags.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTag(tag === t ? null : t)}
                        className={cn(
                          "mono min-h-[28px] text-[11px] transition-colors duration-fast ease-out",
                          tag === t ? "text-accent" : "text-dim hover:text-fg",
                        )}
                      >
                        #{t}
                      </button>
                    ))}
                    <span aria-hidden className="h-3 w-px bg-line" />
                    {product && note.from ? (
                      <Link
                        href={`/work/${note.from}`}
                        className="inline-flex min-h-[28px] items-center text-[12px] text-muted underline decoration-line underline-offset-4 transition-colors duration-fast ease-out hover:decoration-accent"
                      >
                        from {product}
                      </Link>
                    ) : (
                      <span className="text-[12px] text-dim">general</span>
                    )}
                    <span className="mono ml-auto text-[11px] text-dim tnum">
                      {note.date}
                    </span>
                  </div>
                </div>

                {/* The title already links here, so this one is for the
                    pointer only. The note's own page has the alt text. */}
                {note.screen ? (
                  <Link
                    href={noteHref(note)}
                    aria-hidden
                    tabIndex={-1}
                    className="relative block aspect-[16/10] overflow-hidden rounded-md active:scale-[0.99] motion-safe:transition-transform motion-safe:duration-fast motion-safe:ease-out sm:col-start-2 md:col-start-3"
                  >
                    <Image
                      src={note.screen.src}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, 260px"
                      className="object-cover"
                    />
                  </Link>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>

      {shown.length === 0 ? (
        <p className="py-16 text-center text-[14px] text-dim">
          Nothing tagged #{tag} yet.
        </p>
      ) : null}
    </>
  );
}

function Chip({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "min-h-[32px] rounded-md border px-2.5 py-1 font-mono text-[11px] lowercase",
        "transition-[transform,background-color,color,border-color] duration-fast ease-out",
        "active:scale-[0.96]",
        active
          ? "border-accent bg-accent text-accent-fg"
          : "border-line bg-surface text-dim hover:bg-surface-hover hover:text-fg",
      )}
    >
      {children}
    </button>
  );
}
