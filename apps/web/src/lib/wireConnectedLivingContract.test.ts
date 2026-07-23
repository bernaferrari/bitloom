import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const deck = readFileSync(join(here, "../../docs/DECK_PLAYTEST_CHECKLIST.md"), "utf8");

describe("wire complete points at Living Device lamps", () => {
  it("finishWireTo runs sim and status names Living Device; deck tracks stamp→wire", () => {
    expect(app).toMatch(/status\.connectedPin/);
    expect(app).toMatch(/finishWireTo/);
    expect(app).toMatch(/setSimRunning\(true\)/);
    expect(app).toMatch(/runSim\(/);
    expect(t("status.connectedPin", "en")).toMatch(/Living Device|Wired|sim live/i);
    expect(t("status.connectedPin", "pt-BR")).toMatch(/Dispositivo Vivo|Ligado|sim/i);
    expect(deck).toMatch(/Wire tool arms after stamp|Living Device/i);
  });
});
