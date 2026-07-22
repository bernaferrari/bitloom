import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("mission track chips i18n", () => {
  it("BUILD/RUN/EXPLAIN track chips use t()", () => {
    expect(app).toMatch(/data-mission-track/);
    expect(app).toMatch(/track\.build/);
    expect(app).toMatch(/track\.run/);
    expect(app).toMatch(/track\.explain/);
    expect(app).not.toMatch(/Track · BUILD \(scaffold\)/);
    expect(app).not.toMatch(/Track · RUN \(core lab\)/);
    expect(t("track.build", "pt-BR")).toMatch(/BUILD|Trilha|esqueleto|MONTAR/i);
  });
});
