import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("Make Chip → stamp factory loop", () => {
  it("auto-arms sealed chip and exposes stamp inventory chrome", () => {
    expect(app).toMatch(/registerFoldedModule/);
    expect(app).toMatch(/armFoundryModule\(/);
    expect(app).toMatch(/makeChipArmedStamp|armFoundryModule\(result\.childCircuitId\)/);
    expect(app).toMatch(/data-foundry-inventory/);
    expect(app).toMatch(/data-foundry-stamp-chip|data-foundry-module/);
    expect(app).toMatch(/data-stamp-armed|is-armed/);
    expect(app).toMatch(/foundryInvHint|status\.foundryInvHint/);
    expect(t("status.foundryInvTitle", "en")).toMatch(/stamp|chip/i);
    expect(t("status.foundryInvHint", "pt-BR")).toMatch(/Make Chip|carimb/i);
    expect(t("status.makeChipArmedStamp", "en")).toMatch(/armed|stamp/i);
    expect(t("status.stampNeedFold", "en")).toMatch(/Make Chip/i);
    expect(t("status.stampNeedFold", "pt-BR")).toMatch(/Make Chip|carimb|chip/i);
    expect(t("status.armedModule", "en")).toMatch(/Stamp armed|board/i);
    expect(t("menu.foldModule", "en")).toBe("Make Chip");
    expect(t("clear.foldHint", "en")).toMatch(/stamp/i);
  });
});
