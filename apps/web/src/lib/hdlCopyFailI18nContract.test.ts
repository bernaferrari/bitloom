import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("HDL copy + failing vector i18n", () => {
  it("copy bluespec/verilog buttons use t()", () => {
    expect(app).toMatch(/status\.copyBluespecFsm/);
    expect(app).toMatch(/status\.copyBluespecNetlist/);
    expect(app).toMatch(/status\.copyVerilogStructural/);
    expect(app).not.toMatch(/>\s*Copy Bluespec \(FSM rules\)\s*</);
    expect(t("status.copyBluespecFsm", "pt-BR")).toMatch(/Copiar|Bluespec|FSM/i);
  });

  it("failing vector row chrome uses t()", () => {
    expect(app).toMatch(/status\.failingVectorRow/);
    expect(app).not.toMatch(/Failing vector · row \{/);
    expect(t("status.failingVectorRow", "pt-BR").replace("{n}", "2")).toMatch(/Vetor|linha 2/i);
  });

  it("mismatched outs chrome uses t()", () => {
    expect(app).toMatch(/status\.mismatchedOuts/);
    expect(app).not.toMatch(/>Mismatched: \{/);
    expect(t("status.mismatchedOuts", "pt-BR")).toMatch(/Divergente|outs/i);
  });
});
