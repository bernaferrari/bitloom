import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.pathLogicCraft",
  "cta.continueBoolean",
  "cta.continueBooleanRec",
  "rail.unlockStage1Mit",
  "toast.pathChoiceBlurb",
  "dock.clearedPathTip",
  "path.pickerTip",
  "status.pathChosen",
  "status.kmapTransfer",
  "cta.seeAllPaths",
  "research.factoryPreview",
  "research.factoryPreviewRec",
  "track.run",
] as const;

describe("Logic craft / Stage / Preview chrome localized in pt-BR", () => {
  it("uses Ofício lógico / Estágio / Prévia for stranger-facing path chrome", () => {
    for (const k of KEYS) {
      const pt = t(k, "pt-BR");
      expect(pt, k).not.toMatch(/Logic craft/);
      expect(pt, k).not.toMatch(/\bStage \d/);
      expect(pt, k).not.toMatch(/\bPreview\b/);
      expect(pt, k).not.toMatch(/\bpaths\b/);
    }
    expect(t("status.pathLogicCraft", "pt-BR")).toMatch(/Ofício lógico/);
    expect(t("status.pathChosen", "pt-BR")).toMatch(/Estágio 1/);
    expect(t("research.factoryPreview", "pt-BR")).toMatch(/Prévia/);
    expect(t("cta.continueBoolean", "en")).toMatch(/Logic craft|Boolean craft/i);
    expect(t("cta.continueBoolean", "pt-BR")).toMatch(/Ofício lógico/);
  });
});
