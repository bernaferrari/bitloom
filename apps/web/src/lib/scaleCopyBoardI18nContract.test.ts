import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, "scaleCopy.ts"), "utf8");

describe("scaleCopy pt-BR board loanword", () => {
  it("does not keep bare board in PT blurbs", () => {
    // TITLE/BLURB PT maps use : "..." values; EN keys may still say board
    const ptSection = src.includes("const PT")
      ? src.slice(src.indexOf("const PT"))
      : src;
    for (const m of ptSection.matchAll(/: "([^"]*)"/g)) {
      const v = m[1];
      if (!v) continue;
      if (/\bboard\b/i.test(v) && !/placa/i.test(v)) {
        throw new Error(`scaleCopy PT value has bare board: ${v}`);
      }
    }
    expect(src).toMatch(/instrumentos na placa/);
  });
});
