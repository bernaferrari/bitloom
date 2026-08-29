import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { t } from "./i18n";

const ALL = [
  "factory",
  "testStructure",
  "progress",
  "crash",
  "hierarchy",
  "deck",
  "mit",
  "softlock",
  "exam",
  "pathChoice",
  "emptyEndgame",
  "achievements",
  "language",
  "ai",
  "logisim",
] as const;

describe("Support FAQ Transfer complete coverage + EN stage opens", () => {
  it("every FAQ names Transfer complete / Transferência completa; stage opens EN is English", () => {
    for (const id of ALL) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Law:/);
      expect(en, id).toMatch(/Transfer complete/);
      expect(en, id).toMatch(/Living Device|Gate-2/i);
      expect(pt, id).toMatch(/Lei:/);
      expect(pt, id).toMatch(/Transferência completa/);
      expect(pt, id).toMatch(/Dispositivo Vivo|Gate-2/i);
      // keep honesty floors
      expect(en.length, id).toBeGreaterThan(400);
    }

    expect(t("toast.stageOpens", "en")).toMatch(/^Law:/);
    expect(t("toast.stageOpens", "en")).toMatch(/opens \{list\} on Living Device/i);
    expect(t("toast.stageOpens", "en")).not.toMatch(/abre/);
    expect(t("toast.stageClearedNext", "en")).toMatch(/\{opens\}/);
    expect(t("toast.stageClearedSpine", "en")).toMatch(/Gate-2/);
  });
});
