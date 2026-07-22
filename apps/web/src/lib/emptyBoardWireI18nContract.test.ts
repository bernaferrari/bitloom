import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("empty board wire tip i18n", () => {
  it("does not hardcode English after the W kbd and localizes starter CTAs", () => {
    const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/empty\.newBoardWire/);
    expect(app).not.toMatch(/and connect pin to pin\./);
    expect(t("empty.newBoardWire", "en")).toMatch(/connect pin/i);
    expect(t("empty.newBoardWire", "pt-BR")).toMatch(/pino/);
    expect(t("empty.newBoardWire", "pt-BR")).not.toMatch(/connect pin/i);
    for (const key of ["cta.placeStarter", "coach.placeStarter", "coach.boardEmpty"] as const) {
      const pt = t(key, "pt-BR");
      expect(pt.toLowerCase(), key).not.toMatch(/\bstarter\b/);
      expect(t(key, "en").length, key).toBeGreaterThan(3);
    }
  });
});
