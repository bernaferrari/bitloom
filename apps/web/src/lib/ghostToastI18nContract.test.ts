import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { localizeGhostDelta } from "./ghostDeltaCopy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("ghost toast i18n", () => {
  it("ghost clear path localizes delta and kicker", () => {
    expect(app).toMatch(/localizeGhostDelta\(prevGhost, snap, localeId\(\)\)/);
    expect(app).toMatch(/status\.ghostKicker/);
    expect(app).not.toMatch(/cs-toast-kicker">Ghost</);
    expect(t("status.ghostKicker", "pt-BR")).toMatch(/Ghost|Fantasma/);
    const pt = localizeGhostDelta(undefined, { gates: 2, wires: 1, delay: 1, area: 2, modules: 0 }, "pt-BR")!;
    expect(pt.text).toMatch(/Primeira limpeza|ghost/i);
  });

  it("ghost best line is localized", () => {
    const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/ghost\.bestLine/);
    expect(app).not.toMatch(/>\s*Best \{/);
    expect(t("ghost.bestLine", "pt-BR")).toMatch(/Melhor/);
  });
});
