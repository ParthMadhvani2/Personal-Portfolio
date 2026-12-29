import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

import { products } from "../data/products";
import { MARK_SVG } from "./mark-svg";

const MARK_URI = `data:image/svg+xml;base64,${Buffer.from(MARK_SVG).toString("base64")}`;

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

export type Face = { weight: 400 | 600; data: ArrayBuffer };

let fontCache: Promise<Face[]> | null = null;

/**
 * Loads real Instrument Sans faces for the card, the face the site's headings use.
 * Without them ImageResponse cannot synthesise weight, and every title renders
 * at regular, which is the wrong impression for a card about interface craft. Both weights are loaded, or the whole card
 * ends up bold including its body copy.
 *
 * Fetched once per build and cached. If the network is unavailable the card
 * falls back to the default face rather than failing the build.
 */
export async function faces(): Promise<Face[]> {
  if (!fontCache) {
    fontCache = (async () => {
      const load = async (weight: 400 | 600): Promise<Face | null> => {
        try {
          // An old user-agent makes the CSS API return TTF rather than WOFF2,
          // which is the only format ImageResponse accepts.
          const css = await fetch(
            `https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@${weight}`,
            { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 6.1)" } },
          ).then((r) => r.text());
          const url = css.match(/src:\s*url\((.+?)\)/)?.[1];
          if (!url) return null;
          return {
            weight,
            data: await fetch(url).then((r) => r.arrayBuffer()),
          };
        } catch {
          return null;
        }
      };
      const loaded = await Promise.all([load(400), load(600)]);
      return loaded.filter((f): f is Face => f !== null);
    })();
  }
  return fontCache;
}

/**
 * The light theme's colours. The card is drawn outside the browser, so it cannot
 * read the CSS variables in globals.css; keep the two in step.
 */
const color = {
  text: "#101828",
  muted: "#52525b",
  line: "rgba(16, 24, 40, 0.12)",
  surface: "#ffffff",
};

const ground = {
  "tone-blue": "#dfe8fd",
  "tone-amber": "#fdeabf",
  "tone-orange": "#fbe0cd",
  "tone-violet": "#e9e2fb",
  "tone-plain": "#eeeee9",
  page: "#fbfbfa",
};

export type Ground = keyof typeof ground;

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

/** Reads a picture into the card at build time. A missing file fails the build. */
async function embed(...file: string[]) {
  const full = path.join(process.cwd(), ...file);
  const data = await readFile(full);
  return `data:${MIME[path.extname(full)]};base64,${data.toString("base64")}`;
}

/** A file in public/, by its URL. PNG, JPEG or SVG. */
export const publicImage = (url: string) => embed("public", url);

/**
 * A product screen, by its URL. The renderer cannot decode WebP, so it reads the
 * JPEG copy in assets/og. README has the command that makes one.
 */
export const screenImage = (url: string) =>
  embed("assets/og", `${path.basename(url, ".webp")}.jpg`);

/**
 * A still of a component, by its id: 640 by 457 on a clear ground. Only the ones
 * that draw an object have one.
 */
export const craftImage = (id: string) => embed("assets/og", `${id}.png`);

type Picture = {
  src: string;
  /** Width over height. Product screens are 16:10. */
  ratio?: number;
  /** Runs off the bottom edge, for a tall page. */
  bleed?: boolean;
};

type Args = {
  /** Beside the mark. The name, unless the title already says it. */
  byline?: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  ground?: Ground;
  /** Product icon, above the title. */
  icon?: string;
  /** One picture, beside the text. */
  picture?: Picture;
  /** Three pictures or drawings, in a row under the text. */
  row?: React.ReactNode[];
  /** Small chips along the bottom, for a card with no picture. */
  tags?: string[];
};

const PAD = 56;
const ROW_GAP = 16;
const ROW_W = (OG_SIZE.width - PAD * 2 - ROW_GAP * 2) / 3;
export const ROW_TILE = { width: ROW_W, height: ROW_W / 1.6 };

const PICTURE_W = 640;

function titleSize(title: string, narrow: boolean) {
  const n = title.length;
  if (narrow) return n > 48 ? 44 : n > 30 ? 50 : n > 9 ? 64 : 76;
  return n > 48 ? 62 : n > 26 ? 76 : 96;
}

/** A product screen sized for the row. */
export function RowScreen({ src }: { src: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      width={ROW_TILE.width}
      height={ROW_TILE.height}
      style={{ borderRadius: 16 }}
      alt=""
    />
  );
}

/** The lead products' screens, in the order the home page shows them. */
export async function productRow() {
  const covers = products.flatMap((p) => (p.cover ? [p.cover] : []));
  const screens = await Promise.all(covers.map(screenImage));
  return screens.map((src, i) => <RowScreen key={covers[i]} src={src} />);
}

/**
 * One renderer for every route's social card, so a new page cannot ship with a
 * missing or mismatched preview. Generated at build time into static PNGs.
 *
 * The card is read at thumbnail size in a feed, so the picture does the work and
 * the text is kept to a name and one line. X prints the page title over the
 * bottom left corner, so nothing that has to be read sits there.
 */
export async function ogImage({
  byline = "parth madhvani",
  eyebrow,
  title,
  subtitle,
  ground: tone = "page",
  icon,
  picture,
  row,
  tags = [],
}: Args) {
  const loaded = await faces();
  const hasFont = loaded.length === 2;
  const ratio = picture?.ratio ?? 1.6;

  return new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        background: ground[tone],
        color: color.text,
        padding: PAD,
        fontFamily: hasFont ? "Instrument Sans" : "sans-serif",
        fontWeight: 400,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 24,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {/* The mark itself, not a text stand-in for it. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MARK_URI} width={44} height={44} alt="" />
          <div style={{ display: "flex", fontWeight: 600 }}>{byline}</div>
        </div>
        <div style={{ display: "flex", color: color.muted }}>{eyebrow}</div>
      </div>

      <div
        style={{
          display: "flex",
          flex: 1,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: OG_SIZE.width - PAD * 2 - (picture ? PICTURE_W + 36 : 0),
          }}
        >
          {icon ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={icon}
              width={72}
              height={72}
              style={{ marginBottom: 24, borderRadius: 16 }}
              alt=""
            />
          ) : null}
          <div
            style={{
              display: "flex",
              fontSize: titleSize(title, Boolean(picture)),
              fontWeight: 600,
              letterSpacing: picture ? -2 : -3,
              lineHeight: 1.04,
            }}
          >
            {title}
          </div>
          {subtitle ? (
            <div
              style={{
                display: "flex",
                marginTop: 18,
                fontSize: picture ? 28 : 32,
                color: color.muted,
                lineHeight: 1.35,
              }}
            >
              {subtitle}
            </div>
          ) : null}
        </div>

        {picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={picture.src}
            width={picture.bleed ? 460 : PICTURE_W}
            height={(picture.bleed ? 460 : PICTURE_W) / ratio}
            style={{
              borderRadius: 20,
              ...(picture.bleed
                ? {
                    alignSelf: "flex-start",
                    marginTop: 36,
                    marginRight: 48,
                    border: `1px solid ${color.line}`,
                  }
                : {}),
            }}
            alt=""
          />
        ) : null}
      </div>

      {row ? <div style={{ display: "flex", gap: ROW_GAP }}>{row}</div> : null}

      {tags.length > 0 ? (
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          {tags.slice(0, 5).map((t) => (
            <div
              key={t}
              style={{
                display: "flex",
                border: `1px solid ${color.line}`,
                background: color.surface,
                borderRadius: 10,
                padding: "8px 16px",
                fontSize: 22,
                color: color.muted,
              }}
            >
              {t}
            </div>
          ))}
        </div>
      ) : null}
    </div>,
    {
      ...OG_SIZE,
      fonts: hasFont
        ? loaded.map((f) => ({
            name: "Instrument Sans",
            data: f.data,
            weight: f.weight,
            style: "normal" as const,
          }))
        : undefined,
    },
  );
}
