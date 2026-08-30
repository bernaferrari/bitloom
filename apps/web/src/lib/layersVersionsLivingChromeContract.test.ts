import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const LAYER_KEYS = [
  "layers.title",
  "layers.active",
  "layers.showFloor",
  "layers.hideFloor",
  "layers.ghost",
  "layers.solo",
  "layers.onFloor",
  "layers.emptyFloor",
  "layers.addFloor",
  "layers.floorName",
  "layers.logic",
  "layers.control",
  "layers.power",
  "layers.namePlaceholder",
  "layers.tip",
  "layers.help",
  "layers.viaTipMid",
] as const;

const VERSION_KEYS = [
  "versions.namePlaceholder",
  "versions.kindAuto",
  "versions.kindNamed",
  "versions.partsWires",
] as const;

describe("layers/versions chrome anchors Living Device", () => {
  it("floor tools and version labels name the Living Device EN+pt-BR", () => {
    for (const key of [...LAYER_KEYS, ...VERSION_KEYS]) {
      expect(t(key, "en"), key).toMatch(/Living Device/i);
      expect(t(key, "pt-BR"), key).toMatch(/Dispositivo Vivo/i);
    }
    expect(t("layers.floorName", "en")).toMatch(/Floor \{n\}/);
    expect(t("layers.floorName", "pt-BR")).toMatch(/Andar \{n\}/);
    expect(t("layers.addFloor", "pt-BR")).toMatch(/Andar|\+/);
    expect(t("layers.emptyFloor", "pt-BR")).toMatch(/Andar vazi/i);
    expect(t("layers.viaTipBefore", "pt-BR")).toMatch(/Dica/i);
    expect(t("versions.diffSummary", "en")).toMatch(/\{added\}/);
    expect(t("toast.stageGateBlurb", "en")).toMatch(/MIT lab beat|BUILD|Living Device/i);
    expect(t("toast.stageGateBlurb", "pt-BR")).toMatch(/batida|MONTAR|Dispositivo Vivo/i);
  });
});
