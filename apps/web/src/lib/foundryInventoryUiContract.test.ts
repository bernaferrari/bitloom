import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("foundry inventory UI", () => {
  it("surfaces inventory chips that arm modules", () => {
    expect(app).toMatch(/data-foundry-inventory/);
    expect(app).toMatch(/data-foundry-module=/);
    expect(app).toMatch(/armFoundryModule\(mod\.id\)/);
    expect(app).toMatch(/foundryFloor\(\)\.modules/);
  });

  it("foundry floor button and inventory title are localized stamp chrome", () => {
    expect(app).toMatch(/status\.foundryFloorBtn/);
    expect(app).not.toMatch(/>\s*Foundry floor\s*</);
    expect(app).toMatch(/status\.foundryInvTitle/);
    expect(app).toMatch(/status\.foundryInvHint|data-foundry-inv-hint/);
    expect(t("status.foundryInvTitle", "pt-BR")).toMatch(/Chip|carimb/i);
    expect(t("status.foundryInvHint", "en")).toMatch(/Make Chip|stamp/i);
  });

  it("armFoundryModule reads reactive foundryFloor signal", () => {
    const i = app.indexOf("function armFoundryModule");
    const body = app.slice(i, i + 500);
    expect(body).toMatch(/foundryFloor\(\)/);
    expect(body).not.toMatch(/const floor = loadFoundryFloor\(\)/);
  });
});
