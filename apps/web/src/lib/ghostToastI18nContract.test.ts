import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { localizeGhostDelta } from "./ghostDeltaCopy";

const here = dirname(fileURLToPath(import.meta.url));

describe("ghost toast i18n", () => {
  it("ghost clear path localizes delta and kicker", () => {

    expect(t("status.ghostKicker", "pt-BR")).toMatch(/Ghost|Fantasma/);
    const pt = localizeGhostDelta(undefined, { gates: 2, wires: 1, delay: 1, area: 2, modules: 0 }, "pt-BR")!;
    expect(pt.text).toMatch(/Primeira limpeza|ghost/i);
  });

  it("ghost best line is localized", () => {

    expect(t("ghost.bestLine", "pt-BR")).toMatch(/Melhor/);
  });
});
