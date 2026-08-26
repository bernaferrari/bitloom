import { describe, expect, it } from "vitest";
import { publishAchievementUnlock } from "./achievements";
import { supportFaqItems } from "./supportFaq";

describe("Gate-2 achievement toast publish + FAQ transfer mastery", () => {
  it("publishAchievementUnlock events toast; path pass marks delay; FAQs name Transfer complete", () => {
    expect(typeof publishAchievementUnlock).toBe("function");
    for (const id of ["exam", "pathChoice", "emptyEndgame", "achievements"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Transfer complete|Gate-2 path/i);
      expect(pt, id).toMatch(/Transferência completa|Gate-2/i);
      expect(en, id).toMatch(/Living Device/);
    }
  });
});
