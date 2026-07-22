
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("module nav + fold leverage", () => {
  it("breadcrumb stack and clear-fold CTA exist", () => {
    expect(app).toMatch(/data-module-breadcrumb/);
    expect(app).toMatch(/data-module-up/);
    expect(app).toMatch(/pushModuleParent/);
    expect(app).toMatch(/data-clear-fold-module/);
    expect(app).toMatch(/offerFold/);
    expect(app).toMatch(/clear\.foldModule/);
  });
});
