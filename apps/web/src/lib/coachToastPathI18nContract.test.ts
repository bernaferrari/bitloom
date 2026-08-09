import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const toast = readFileSync(join(here, "coachToastCopy.ts"), "utf8");

describe("coachToast path loanword pt-BR", () => {
  it("does not keep bare path in PT toast values", () => {
    for (const m of toast.matchAll(/: "([^"]*)"/g)) {
      const v = m[1];
      if (!v) continue;
      if (/\bpath\b/i.test(v) && !/caminho/i.test(v)) {
        // allow EN keys only on left side; values should be PT
        throw new Error(`coachToast value still has bare path: ${v}`);
      }
    }
    expect(toast).toMatch(/Síntese de caminho ok/);
  });
});
