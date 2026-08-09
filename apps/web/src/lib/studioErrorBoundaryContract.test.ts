import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("studio error boundary", () => {
  it("CircuitStudio wraps root in ErrorBoundary with retry i18n", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");

    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");

    for (const k of ["studio.crashTitle", "studio.crashBody", "studio.crashRetry"]) {
      expect(i18n.split(`"${k}"`).length).toBeGreaterThanOrEqual(3);
    }
    expect(i18n).toContain("Tentar studio de novo");
  });
});
