import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

const KEYS = [
  "stuck.restoreSeed",
  "stuck.failNext",
  "coach.boardEmpty",
] as const;

describe("seed loanword pt-BR framing", () => {
  it("uses placa inicial instead of bare seed on stuck/empty/coach paths", () => {
    for (const key of KEYS) {
      const pt = t(key, "pt-BR");
      expect(pt.toLowerCase(), key).not.toMatch(/\bseed\b/);
      expect(pt.toLowerCase(), key).toMatch(/placa inicial|starter|resgate/);
      expect(t(key, "en").toLowerCase(), key).toMatch(/seed|starter|empty|restore|fail/);
    }
    expect(t("stuck.restoreSeed", "pt-BR")).toMatch(/placa inicial/i);
    const toast = readFileSync(join(here, "coachToastCopy.ts"), "utf8");
    // PT values (right-hand side) should not keep bare seed
    for (const m of toast.matchAll(/: "([^"]*)"/g)) {
      const v = m[1];
      if (!v) continue;
      if (/\bseed\b/i.test(v)) {
        throw new Error(`coachToast PT value still has seed: ${v}`);
      }
    }
  });
});
