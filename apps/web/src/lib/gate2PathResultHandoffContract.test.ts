import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";
import { achievementCopy } from "./achievementCopy";
import { ACHIEVEMENTS } from "./achievements";

describe("Gate-2 path result handoff + achievements FAQ/store", () => {
  it("path exam results use Gate-2 tips; achievements FAQ names Transfer complete; store tracks it", () => {
    for (const k of [
      "exam.pathPassGoal",
      "exam.pathPassBlurb",
      "exam.pathFailGoal",
      "exam.pathFailBlurb",
      "exam.pathLivingLabsBlurb",
    ] as const) {
      expect(t(k, "en")).toMatch(/^Law:/);
      expect(t(k, "pt-BR")).toMatch(/^Lei:/);
      expect(t(k, "en")).toMatch(/Living Device|Gate-2|MESI|ROB|3C|transfer/i);
      expect(t(k, "pt-BR")).toMatch(/Dispositivo Vivo|Gate-2|MESI|ROB|3C|transfer/i);
    }

    const ach = supportFaqItems("en").find((x) => x.id === "achievements")!.a;
    expect(ach).toMatch(/Transfer complete|Gate-2 path/i);
    expect(ach).toMatch(/Living Device/);
    expect(ach).toMatch(/AppID|local/i);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "achievements")!.a).toMatch(
      /Transferência completa|Gate-2/i,
    );

    const row = ACHIEVEMENTS.find((a) => a.id === "gate2_transfer")!;
    expect(row).toBeTruthy();
    expect(row.blurb).toMatch(/Transfer complete|Gate-2 path/i);
    const pt = achievementCopy("gate2_transfer", "pt-BR", { title: row.title, blurb: row.blurb });
    expect(pt.title).toMatch(/Transferência completa/i);
  });
});
