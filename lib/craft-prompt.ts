import fs from "node:fs";
import path from "node:path";
import type { CraftMeta } from "../data/crafts";
import { SITE_URL } from "../data/site";
import config from "../tailwind.config";
import type { craftSource } from "./craft-source";

/**
 * One message a coding agent can act on: the files, the packages, and the
 * styles they lean on. The files alone are not enough. StatusPill copied by
 * hand lands with no pulse and no colours, because both live in globals.css.
 *
 * All of it is read from the source, so a prompt cannot fall behind the code.
 */
export function craftPrompt(
  craft: CraftMeta,
  { files, packages }: ReturnType<typeof craftSource>,
) {
  const install = packages.filter((p) => p !== "react" && p !== "next");
  const { css, easeOut } = stylesFor(files.map((f) => f.code).join("\n"));

  const rules = [
    "Put the files where this project keeps its components, and fix the import paths. If it already has a `cn` helper, use that one.",
    install.length
      ? `Install what is missing: ${install.join(", ")}. Do not add an animation library.`
      : "It needs no packages beyond React. Do not add an animation library.",
    "Keep the behaviour, the timing and the accessibility as they are. The comments say why each one is there.",
    "Use this project's own colours where it has a match, and add from the styles below only what is missing. If a name is taken and means something else here, as `accent` does in shadcn, rename mine.",
    easeOut &&
      `In this code \`ease-out\` and \`var(--ease-out)\` mean \`${easeOut}\`. Tailwind has its own, so write the curve into this component instead of changing it for the whole project.`,
    "The styles are written for Tailwind 4. On Tailwind 3, put the same names in `theme.extend`. Without Tailwind, turn the classes into whatever this project uses.",
    packages.includes("next") &&
      "It uses `next/image`. Outside Next.js, use a plain `img` and keep the width and height.",
    craft.setup,
  ].filter(Boolean);

  return [
    `Add the ${craft.name} component to this project.`,
    `What it is for: ${craft.principle}`,
    rules.map((rule, i) => `${i + 1}. ${rule}`).join("\n"),
    "When it is in, run the type check and show me one small example of it in use.",
    ...files.map((f) => fence(f.path, f.path.split(".").pop() ?? "", f.code)),
    fence("Styles", "css", css),
    `Source: ${SITE_URL}/crafts/${craft.id} (MIT)`,
  ].join("\n\n");
}

const fence = (title: string, language: string, code: string) =>
  `## ${title}\n\n\`\`\`${language}\n${code}\n\`\`\``;

/* ------------------------------------------------------------------------- */

type Rule = { head: string; text: string };

const globals = topLevelRules(
  fs
    .readFileSync(path.join(process.cwd(), "app", "globals.css"), "utf8")
    .replace(/\/\*[\s\S]*?\*\/\n?/g, ""),
);

const light = variables(":root");
const dark = { ...light, ...variables(':root[data-theme="dark"]') };

const theme = config.theme?.extend as {
  colors: Record<string, string>;
  transitionDuration: Record<string, string>;
};

const COLOUR =
  /^(?:bg|text|border(?:-[trblxy])?|divide|ring|outline|fill|stroke|decoration|caret|placeholder|from|via|to)-(.+?)(?:\/.+)?$/;

const REDUCED_MOTION = `@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}`;

function stylesFor(source: string) {
  const code = source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
  const classes = new Set(
    Array.from(code.matchAll(/"([^"\n]*)"|`([^`]*)`/g), (m) => m[1] ?? m[2])
      .flatMap((text) => text.split(/\s+/))
      // Drop variants: hover:bg-surface needs the same colour as bg-surface.
      .map((name) =>
        name.replace(/^(?:[^:[\]]*(?:\[[^\]]*\])?[^:[\]]*:)+!?/, ""),
      ),
  );

  const rules = globals
    .filter(
      ({ head, text }) =>
        (head.startsWith(".") && classes.has(head.slice(1))) ||
        (head.startsWith("@keyframes") &&
          code.includes(`${head.split(" ")[1]} `)) ||
        (head.startsWith("::view-transition") &&
          code.includes("startViewTransition")) ||
        (head.includes("reduced-transparency") &&
          Array.from(classes).some((c) => c && text.includes(`.${c} {`))),
    )
    .map((rule) => portable(rule.text));

  const colours = Object.keys(theme.colors).filter(
    (name) =>
      Array.from(classes).some((c) => COLOUR.exec(c)?.[1] === name) ||
      rules.some((rule) => rule.includes(`var(--color-${name})`)),
  );

  // Variables the code reads with no fallback and does not set itself.
  const raw = Array.from(
    new Set(Array.from(code.matchAll(/var\((--[\w-]+)\)/g), (m) => m[1])),
  ).filter((v) => v !== "--ease-out" && !code.includes(`"${v}"`));
  for (const v of raw) {
    if (!light[v]) throw new Error(`No value for ${v} in globals.css`);
  }

  const palette = (from: Record<string, string>) =>
    colours.map((c) => `--color-${c}: ${resolve(theme.colors[c], from)};`);
  const named = (from: Record<string, string>) =>
    raw.map((v) => `${v}: ${resolve(from[v], from)};`);

  const timing = [
    ...["fast", "slow"]
      .filter((d) => classes.has(`duration-${d}`))
      .map(
        (d) => `--transition-duration-${d}: ${theme.transitionDuration[d]};`,
      ),
    ...["drawer", "in-out"]
      .filter((e) => classes.has(`ease-${e}`))
      .map((e) => `--ease-${e}: ${light[`--ease-${e}`]};`),
  ];

  // ThemeToggle switches the attribute itself. Everything else can follow
  // whatever the project already does.
  const darkLines = [...palette(dark), ...named(dark)];
  const darkBlock = !darkLines.length
    ? []
    : code.includes('"data-theme"')
      ? [block(':root[data-theme="dark"]', darkLines)]
      : [
          `/* Use whatever this project does for dark mode. */\n${block(".dark", darkLines)}`,
        ];

  const css = [
    block("@theme", [...palette(light), ...timing]),
    block(":root", named(light)),
    ...darkBlock,
    ...rules,
    `/* This covers the whole project. If it has no rule like it and you would rather not add one, limit it to this component. */\n${REDUCED_MOTION}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  const easeOut =
    classes.has("ease-out") || code.includes("var(--ease-out)")
      ? light["--ease-out"]
      : undefined;

  return { css, easeOut };
}

/** Top-level rules, by counting braces. The file is ours, so no parser. */
function topLevelRules(css: string): Rule[] {
  const rules: Rule[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === ";" && depth === 0) start = i + 1;
    if (css[i] !== "}" || --depth > 0) continue;
    const text = css.slice(start, i + 1).trim();
    rules.push({ head: text.slice(0, text.indexOf("{")).trim(), text });
    start = i + 1;
  }
  return rules;
}

function variables(selector: string): Record<string, string> {
  const rule = globals.find((r) => r.head === selector);
  if (!rule) throw new Error(`No ${selector} in globals.css`);
  return Object.fromEntries(
    Array.from(rule.text.matchAll(/(--[\w-]+):\s*([^;]+);/g), (m) => [
      m[1],
      m[2],
    ]),
  );
}

/** Follows variables down to a plain value. */
function resolve(value: string, from: Record<string, string>): string {
  const next = value
    .replace(" / <alpha-value>", "")
    .replace(/var\((--[\w-]+)\)/g, (_, name) => from[name]);
  return next.includes("var(") ? resolve(next, from) : next;
}

/** Rewrites a rule so it stands on its own outside this site. */
function portable(rule: string) {
  return (
    Object.entries(theme.colors)
      .reduce(
        (text, [name, value]) =>
          text.replaceAll(
            value.replace(" / <alpha-value>", ""),
            `var(--color-${name})`,
          ),
        rule,
      )
      // The site's fonts stay here: titles keep the project's own.
      .replace(/\n\s*font-family:\s*var\(--font-sans\)[^;]*;/g, "")
      .replace(/var\(--font-\w+\),\s*/g, "")
  );
}

const block = (selector: string, lines: string[]) =>
  lines.length ? `${selector} {\n  ${lines.join("\n  ")}\n}` : "";
