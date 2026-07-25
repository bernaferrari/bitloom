import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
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

    const map = JSON.parse(
      readFileSync(join(__dirname, "../../../desktop/steam/achievements.map.json"), "utf8"),
    );
    expect(map.achievements.some((a: { local_id: string }) => a.local_id === "gate2_transfer")).toBe(
      true,
    );
    expect(map.achievements).toHaveLength(ids.length);

    const csv = readFileSync(
      join(__dirname, "../../../desktop/steam/achievements.steamworks_import.csv"),
      "utf8",
    );
    expect(csv).toMatch(/ACH_GATE2_TRANSFER/);
    expect(csv).toMatch(/Transferência completa/);

    const ptPack = JSON.parse(
      readFileSync(join(__dirname, "../../../desktop/steam/achievements.display.pt-BR.json"), "utf8"),
    );
    const ptRow = ptPack.achievements.find((a: { local_id: string }) => a.local_id === "gate2_transfer");
    expect(ptRow.display_pt_BR).toMatch(/Transferência completa/);
    expect(ptRow.blurb_pt_BR).toMatch(/Gate-2|Dispositivo Vivo/);

    const ap = readFileSync(join(__dirname, "../editor/AssessmentPanel.tsx"), "utf8");
    expect(ap).toMatch(/gate2_transfer/);
    expect(ap).toMatch(/mode\(\) === "path"/);
    expect(ap).toMatch(/publishAchievementUnlock|unlockAchievement/);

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
