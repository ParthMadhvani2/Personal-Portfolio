import { Instrument_Sans, Literata } from "next/font/google";
import localFont from "next/font/local";

/**
 * Four families, each with one job, which is what stops a type system reading
 * as decoration:
 *
 *   Instrument  headings. H1 and section H2s, set tight and in lowercase. Found
 *               through uncut.wtf, open licence.
 *   Geist       the interface. Body, buttons, nav, demo UI.
 *   Geist Mono  the machine. Code, URLs, labels, counts, metadata.
 *   Literata    figures and the editorial aside. The three signal numbers
 *               and pull quotes, nowhere else.
 *
 * All four are self-hosted. Instrument Sans and Literata come through next/font/google,
 * which downloads them at build time and serves them from this domain, so a
 * visitor's browser never makes a request to Google; Geist and Geist Mono are
 * versioned in /public/fonts.
 */

export const display = Instrument_Sans({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-display",
  display: "swap",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

export const figure = Literata({
  subsets: ["latin"],
  weight: "variable",
  style: ["normal", "italic"],
  variable: "--font-figure",
  display: "swap",
  fallback: ["Iowan Old Style", "Georgia", "serif"],
});

export const sans = localFont({
  src: "../public/fonts/geist.woff2",
  weight: "400 700",
  variable: "--font-sans",
  display: "swap",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
  adjustFontFallback: "Arial",
});

export const mono = localFont({
  src: "../public/fonts/geist-mono.woff2",
  weight: "400 500",
  variable: "--font-mono",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});
