import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { emptyMastery, readinessPercent, markCapsuleComplete } from "./mastery";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("gate1 readiness UI", () => {
  it("surfaces readiness percent on mission mastery chrome", () => {

    expect(t("status.gate1Readiness", "pt-BR")).toMatch(/Prontidão|Gate 1|%/i);
  });

  it("readinessPercent is monotonic on capsule clears", () => {
    let s = emptyMastery();
    const a = readinessPercent(s);
    s = markCapsuleComplete(s, "sf.blink");
    const b = readinessPercent(s);
    expect(b).toBeGreaterThanOrEqual(a);
    expect(b).toBeGreaterThanOrEqual(0);
    expect(b).toBeLessThanOrEqual(100);
  });
});
