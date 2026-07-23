import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const deck = readFileSync(join(here, "../../docs/DECK_PLAYTEST_CHECKLIST.md"), "utf8");

describe("dock Run + sim idle Living Device orientation", () => {
  it("Run control and sim idle/frozen status name Living Device lamps", () => {
    expect(app).toMatch(/data-dock-run/);
    expect(app).toMatch(/dock\.runAria/);
    expect(t("dock.runAria", "en")).toMatch(/Living Device|Run sim|\(R\)/i);
    expect(t("dock.runAria", "pt-BR")).toMatch(/Dispositivo Vivo|Rodar|\(R\)/i);
    expect(t("status.simIdle", "en")).toMatch(/Living Device|Sim idle|Run/i);
    expect(t("status.simFrozen", "en")).toMatch(/Living Device|frozen|F8/i);
    expect(t("status.simFrozenNote", "pt-BR")).toMatch(/Dispositivo Vivo|congelada/i);
    expect(deck).toMatch(/Run \(R\)|Living Device fabric/i);
  });
});
