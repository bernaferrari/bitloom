import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";

describe("Share Verilog export stranger surface", () => {
  it("Share exposes Verilog export with structural honesty EN+pt-BR", () => {
    const share = readFileSync(join(__dirname, "../editor/ShareCard.tsx"), "utf8");
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(share).toMatch(/data-share-export-verilog/);
    expect(share).toMatch(/onExportVerilog/);
    expect(share).toMatch(/share\.verilog/);
    expect(app).toMatch(/onExportVerilog=\{exportVerilog\}/);
    expect(app).toMatch(/function exportVerilog|exportVerilog\(/);
    expect(t("share.verilog", "en")).toMatch(/Verilog|structural|Living Device/i);
    expect(t("share.verilog", "en")).toMatch(/not a full sim|structural/i);
    expect(t("share.verilog", "pt-BR")).toMatch(/Verilog|Dispositivo Vivo/i);
    expect(t("share.vhdl", "en")).toMatch(/VHDL|structural|Living Device/i);
    expect(t("status.verilogCopied", "en")).toMatch(/Living Device|structural/i);
  });
});
