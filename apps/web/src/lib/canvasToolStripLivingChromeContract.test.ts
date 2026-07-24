import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const canvas = readFileSync(join(here, "../editor/CircuitCanvas.tsx"), "utf8");

const TOOLS = [
  "canvas.toolSelect",
  "canvas.toolPlace",
  "canvas.toolWire",
  "canvas.undo",
  "canvas.redo",
  "canvas.runSim",
  "canvas.exportGit",
] as const;

describe("canvas tool strip anchors Living Device (Steam stranger chrome)", () => {
  it("Select/Place/Wire/Undo/Redo/Run sim name the board EN+pt-BR", () => {
    expect(canvas).toMatch(/canvas\.toolSelect|canvas\.toolWire|canvas\.runSim/);
    expect(canvas).toMatch(/canvas\.undo|canvas\.redo/);
    for (const key of TOOLS) {
      expect(t(key, "en"), key).toMatch(/Living Device/i);
      expect(t(key, "pt-BR"), key).toMatch(/Dispositivo Vivo/i);
    }
    expect(t("canvas.toolSelect", "en")).toMatch(/\(V\)/);
    expect(t("canvas.toolPlace", "en")).toMatch(/\(P\)/);
    expect(t("canvas.toolWire", "en")).toMatch(/\(W\)/);
    expect(t("canvas.runSim", "pt-BR")).toMatch(/Rodar|sim/i);
    expect(t("canvas.undo", "pt-BR")).toMatch(/Desfazer/i);
    // still toolbar-sized
    expect(t("canvas.toolSelect", "en").length).toBeLessThan(40);
    expect(t("canvas.runSim", "en").length).toBeLessThan(36);
  });
});
