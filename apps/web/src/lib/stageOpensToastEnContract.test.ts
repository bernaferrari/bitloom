import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { stageClearEvent, CURRICULUM_STAGES } from "./curriculumStages";
import { supportFaqItems } from "./supportFaq";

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

    const st1 = CURRICULUM_STAGES.find((s) => s.index === 1)!;
    const before: string[] = [];
    const after = [...st1.requiredIds, ...st1.labPath];
    const ev = stageClearEvent(before, after, "en");
    let hit = ev;
    if (!hit) {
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
    expect(hit!.unlockedTitles.every((title) => title.trim().length > 0)).toBe(true);

    const hier = supportFaqItems("en").find((x) => x.id === "hierarchy")!.a;
    expect(hier).toMatch(/Transfer complete|Gate-2/i);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "hierarchy")!.a).toMatch(
      /Transferência completa|Gate-2/i,
    );
  });
});
