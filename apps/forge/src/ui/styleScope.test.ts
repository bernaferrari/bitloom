import { readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Screens load their CSS lazily and it stays loaded, so a rule that starts with a bare `[data-x]`
 * also styles any other screen that happens to use the same attribute. Every attribute used by more
 * than one component must be scoped, unless the components below share that style on purpose.
 */
const SHARED = new Set([
  "data-art-studio", "data-art-top", // the two Bit Art screens
  "data-stage-label", // console map, inside the console
  "data-cpu-map", // both CPU explorers
  "data-transport", "data-mixer", "data-pads", "data-voice", // both loop editors
  "data-machine-popup", "data-circuit-tree",
  "data-pipeline-design", "data-stage-count", "data-flush-control", "data-compare-effects", "data-program-chooser",
  "data-scope", "data-hw-mode", // signal scopes in the processor labs
  "data-tracks",
  "data-package-editor",
]);

function files(dir: string, ext: RegExp): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? files(join(dir, entry.name), ext) : ext.test(entry.name) && !entry.name.includes(".test.") ? [join(dir, entry.name)] : [],
  );
}

/** Selectors of top-level rules (inside at-rules too), with nested rules left out. */
function topSelectors(css: string): string[] {
  const out: string[] = [];
  const stack: string[] = [];
  let buffer = "";
  for (const ch of css.replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (ch === "{") {
      const selector = buffer.trim();
      if (!selector.startsWith("@") && stack.every((s) => s.startsWith("@"))) out.push(...selector.split(/,(?![^(]*\))/).map((s) => s.trim()));
      stack.push(selector);
      buffer = "";
    } else if (ch === "}") {
      stack.pop();
      buffer = "";
    } else if (ch === ";") buffer = "";
    else buffer += ch;
  }
  return out;
}

describe("screen styles", () => {
  it("do not leak through a bare data attribute that another component also uses", () => {
    const users = new Map<string, Set<string>>();
    for (const file of files("src", /\.tsx$/))
      for (const [, attr] of readFileSync(file, "utf8").matchAll(/\b(data-[a-z0-9-]+)(?==)/g))
        users.set(attr!, (users.get(attr!) ?? new Set()).add(basename(file)));
    const leaks = files("src", /\.css$/).flatMap((file) =>
      topSelectors(readFileSync(file, "utf8")).flatMap((selector) => {
        const attr = /^\[(data-[a-z0-9-]+)/.exec(selector)?.[1];
        if (!attr || SHARED.has(attr) || (users.get(attr)?.size ?? 0) < 2) return [];
        // A compound or descendant selector naming an attribute only one component has is already scoped.
        const names = [...selector.matchAll(/\[(data-[a-z0-9-]+)/g)].map((m) => m[1]!);
        return names.some((n) => users.get(n)?.size === 1) || /[.#]/.test(selector) ? [] : [`${basename(file)}: ${selector}`];
      }),
    );
    expect(leaks).toEqual([]);
  });
});
