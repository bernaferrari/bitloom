import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

describe("Gate-2 achievement toast publish + FAQ transfer mastery", () => {
  it("publishAchievementUnlock events toast; path pass marks delay; FAQs name Transfer complete", () => {
    const ach = readFileSync(join(__dirname, "achievements.ts"), "utf8");
    expect(ach).toMatch(/export function publishAchievementUnlock/);
    expect(ach).toMatch(/cs:achievement/);
    expect(ach).toMatch(/queueSteamUnlock/);

    const ap = readFileSync(join(__dirname, "../editor/AssessmentPanel.tsx"), "utf8");
    expect(ap).toMatch(/publishAchievementUnlock\("gate2_transfer"\)/);
    expect(ap).toMatch(/data-path-ach-toast/);
    expect(ap).toMatch(/markPathDelayedComplete/);
    expect(ap).toMatch(/setPathAchToast/);

    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/cs:achievement/);
    expect(app).toMatch(/setAchToast/);

    const eg = readFileSync(join(__dirname, "examGate.ts"), "utf8");
    expect(eg).toMatch(/publishAchievementUnlock\("exam_cleared"\)/);

    for (const id of ["exam", "pathChoice", "emptyEndgame", "achievements"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Transfer complete|Gate-2 path/i);
      expect(pt, id).toMatch(/Transferência completa|Gate-2/i);
      expect(en, id).toMatch(/Living Device/);
    }
  });
});
