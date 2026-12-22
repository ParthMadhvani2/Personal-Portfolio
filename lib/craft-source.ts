import fs from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd(), "components", "craft");
/** Matches the last line of an import, so a list split over lines counts too. */
const IMPORT = /^(?:import|\}) .*?from "([^"]+)";/gm;
const EXTENSIONS = ["", ".tsx", ".ts"];

export type SourceFile = { path: string; code: string };

/**
 * Everything a copy of one component needs, read from its own imports at build
 * time. A hand-kept list went stale: three components were missing a file, and
 * anyone who copied them got code that would not run.
 */
export function craftSource(file: string) {
  const files: SourceFile[] = [];
  const packages = new Set<string>();

  const visit = (absolute: string) => {
    const relative = path.relative(process.cwd(), absolute);
    if (files.some((f) => f.path === relative)) return;

    const code = fs.readFileSync(absolute, "utf8").trimEnd();
    files.push({ path: relative, code });

    const imports = Array.from(code.matchAll(IMPORT), (m) => m[1]);
    for (const from of imports) {
      if (!from.startsWith(".")) {
        packages.add(from.split("/")[0]);
        continue;
      }
      const target = EXTENSIONS.map((ext) =>
        path.resolve(path.dirname(absolute), from + ext),
      ).find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
      if (!target) throw new Error(`${relative} imports ${from}, not found`);
      visit(target);
    }
  };

  visit(path.join(ROOT, file));
  // The class helper is the same two lines every time, so it goes last.
  files.sort((a, b) => Number(isHelper(a)) - Number(isHelper(b)));
  return { files, packages: Array.from(packages).sort() };
}

const isHelper = (f: SourceFile) => f.path.startsWith("lib/cn");
