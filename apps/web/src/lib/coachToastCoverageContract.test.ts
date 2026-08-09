import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { coachToastCopy, coachToastCoverage } from "./coachToastCopy";

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, acc);
    else if (/\.(tsx?|jsx?)$/.test(name)) acc.push(p);
  }
  return acc;
}

describe("coach toast pt-BR coverage", () => {
  it("every coachToastCopy literal resolves under pt-BR (unicode keys)", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const srcRoot = join(root, "src");
    const files = walk(srcRoot);
    const need = new Set<string>();
    const re = /coachToastCopy\("([^"]+)"/g;
    for (const f of files) {
      if (f.endsWith("coachToastCopy.ts")) continue;
      const t = readFileSync(f, "utf8");
      let m: RegExpExecArray | null;
      while ((m = re.exec(t))) {
        const k = m[1];
        if (!k) continue;
        need.add(k);
      }
    }
    expect(need.size).toBeGreaterThan(40);
    const keys = new Set(coachToastCoverage());
    const missing = [...need].filter((s) => !keys.has(s));
    expect(missing, `missing PT keys: ${missing.join(" | ")}`).toEqual([]);
    // unicode sample must not fall through to English
    const sample = [...need].find((s) => /[→—·⊕]/.test(s));
    if (sample) {
      const pt = coachToastCopy(sample, "pt-BR");
      expect(pt).not.toBe(sample);
      expect(pt.length).toBeGreaterThan(0);
    }
    // lock mission toast
    if (need.has("Lock Y=0 · assemble ALU")) {
      expect(coachToastCopy("Lock Y=0 · assemble ALU", "pt-BR")).toMatch(/trave|Trave|ALU/i);
    }
  });
});
