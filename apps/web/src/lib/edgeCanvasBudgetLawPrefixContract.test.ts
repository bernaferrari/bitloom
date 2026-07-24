import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.edgeStepTip",
  "status.edgeRise",
  "status.edgeFall",
  "status.edgeHold",
  "status.clockTreeDone",
  "status.failLampsSelected",
  "fail.overBudget",
  "mission.testBudget",
  "debug.oscillation",
  "canvas.tipPlace",
  "canvas.tipWire",
  "canvas.tipEmpty",
  "canvas.tipEmptyInside",
  "canvas.wireEndpoint",
  "canvas.selectToolHint",
  "chrome.placeModeBlurb",
  "chrome.budget",
] as const;

describe("edge/canvas/budget tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for edge sample, wire path, and budget physics", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.edgeRise", "en")).toMatch(/0→1|sample|Q/i);
    expect(t("fail.overBudget", "en")).toMatch(/Make Chip|budget/i);
    expect(t("canvas.tipEmpty", "pt-BR")).toMatch(/E\/S/);
    expect(t("canvas.tipEmpty", "pt-BR")).not.toMatch(/\bI\/O\b/);
    expect(t("chrome.placeModeBlurb", "pt-BR")).not.toMatch(/W pino/);
  });
});
