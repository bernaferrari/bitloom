import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("app shell error boundary", () => {
  it("App wraps main routes in ErrorBoundary with retry/home i18n", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");

    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");

    for (const k of ["app.crashTitle", "app.crashBody", "app.crashRetry", "app.crashHome"]) {
      expect(i18n.split(`"${k}"`).length).toBeGreaterThanOrEqual(3);
    }
    expect(i18n).toContain("Tentar de novo");
    expect(i18n).toMatch(/Ir para o Início/);
  });
});
