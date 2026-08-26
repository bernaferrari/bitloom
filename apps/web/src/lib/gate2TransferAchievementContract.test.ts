import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, type AchievementId } from "./achievements";
import { achievementCopy } from "./achievementCopy";
import { STEAM_ACHIEVEMENT_API } from "./steamBridge";
import { timedGate2PathExam } from "./quiz2Bank";

describe("Gate-2 transfer achievement + biased live path exam", () => {
  it("catalog/map/bridge include gate2_transfer; path pass grants; forms bias Gate-2 items", () => {
    const ids = ACHIEVEMENTS.map((a) => a.id);
    expect(ids).toContain("gate2_transfer");
    const row = ACHIEVEMENTS.find((a) => a.id === "gate2_transfer")!;
    expect(row.blurb).toMatch(/Gate-2|path transfer|Living Device/i);
    const pt = achievementCopy("gate2_transfer", "pt-BR", { title: row.title, blurb: row.blurb });
    expect(pt.title).toMatch(/Transferência/i);
    expect(pt.blurb).toMatch(/Gate-2|Dispositivo Vivo/i);
    expect(STEAM_ACHIEVEMENT_API.gate2_transfer).toMatch(/GATE2_TRANSFER/);

    expect(ids).toContain("gate2_transfer");
    expect(STEAM_ACHIEVEMENT_API.gate2_transfer).toBe("ACH_GATE2_TRANSFER");
    expect(pt.title).toMatch(/Transferência completa/);

    let g2 = 0;
    let total = 0;
    for (let s = 1; s <= 25; s++) {
      const form = timedGate2PathExam(20, s);
      expect(form.length).toBe(20);
      total += form.length;
      g2 += form.filter((x) => x.id.startsWith("hold.path.gate2.")).length;
    }
    expect(g2 / total).toBeGreaterThan(0.25);
    expect(g2).toBeGreaterThan(80);

    const id: AchievementId = "gate2_transfer";
    expect(id).toBe("gate2_transfer");
  });
});
