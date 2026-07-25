import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";
import { stageClearEvent, CURRICULUM_STAGES } from "./curriculumStages";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

describe("EN stage opens toast lists unlock titles; spine mentions Gate-2", () => {
  it("toast.stageOpens is English on en locale; stageClearEvent titles non-empty; hierarchy FAQ Transfer complete", () => {
    const opensEn = t("toast.stageOpens", "en");
    const opensPt = t("toast.stageOpens", "pt-BR");
    expect(opensEn).toMatch(/^Law:/);
    expect(opensEn).toMatch(/opens \{list\} on Living Device/i);
    expect(opensEn).toMatch(/Support FAQ/);
    expect(opensEn).not.toMatch(/abre/);
    expect(opensPt).toMatch(/abre \{list\}|Dispositivo Vivo/);

    const spineEn = t("toast.stageClearedSpine", "en");
    expect(spineEn).toMatch(/Gate-2|path quiz|elective/i);
    expect(spineEn).toMatch(/Living Device/);
    expect(t("toast.stageClearedSpine", "pt-BR")).toMatch(/Gate-2|Dispositivo Vivo/);

    // Simulate clearing stage 0 -> 1 with all stage-1 required done after boolean-ish completes
    // Use real stage boundaries: complete all required of stage index 1
    const st1 = CURRICULUM_STAGES.find((s) => s.index === 1)!;
    const before: string[] = [];
    const after = [...st1.requiredIds, ...st1.labPath];
    const ev = stageClearEvent(before, after, "en");
    // may be null if stage 1 isn't first cleared from empty - try progressive
    let hit = ev;
    if (!hit) {
      // clear stages in order
      let done: string[] = [];
      for (const st of CURRICULUM_STAGES) {
        const prev = [...done];
        done = [...done, ...st.requiredIds, ...st.labPath];
        hit = stageClearEvent(prev, done, "en");
        if (hit?.unlockedTitles?.length) break;
      }
    }
    expect(hit).toBeTruthy();
    expect(hit!.unlockedTitles.length).toBeGreaterThan(0);
    expect(hit!.unlockedTitles.every((t) => t.trim().length > 0)).toBe(true);

    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/toast\.stageOpens/);
    expect(app).toMatch(/unlockedTitles/);
    expect(app).toMatch(/\{opens\}/);

    const hier = supportFaqItems("en").find((x) => x.id === "hierarchy")!.a;
    expect(hier).toMatch(/Transfer complete|Gate-2/i);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "hierarchy")!.a).toMatch(
      /Transferência completa|Gate-2/i,
    );
  });
});
