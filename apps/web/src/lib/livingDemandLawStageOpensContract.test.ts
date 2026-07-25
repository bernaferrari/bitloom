import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";
import { stageClearEvent, CURRICULUM_STAGES } from "./curriculumStages";

describe("living demand Law prefix + stage opens list on clear toast", () => {
  it("demand tips lead with Law/Lei; stage clear toast can list unlock titles in EN", () => {
    for (const k of ["living.demandMet", "living.demandRaise"] as const) {
      expect(t(k, "en")).toMatch(/^Law:/);
      expect(t(k, "pt-BR")).toMatch(/^Lei:/);
      expect(t(k, "en")).toMatch(/Living Device/);
      expect(t(k, "pt-BR")).toMatch(/Dispositivo Vivo/);
    }

    const opens = t("toast.stageOpens", "en").replace("{list}", "First light, CMOS NAND");
    expect(opens).toMatch(/opens First light, CMOS NAND on Living Device/);
    expect(opens).not.toMatch(/abre/);

    let hit = null as ReturnType<typeof stageClearEvent>;
    let done: string[] = [];
    for (const st of CURRICULUM_STAGES) {
      const prev = [...done];
      done = [...new Set([...done, ...st.requiredIds, ...st.labPath])];
      hit = stageClearEvent(prev, done, "en");
      if (hit?.unlockedTitles?.length) break;
    }
    expect(hit).toBeTruthy();
    const unlocked = t("toast.stageOpens", "en").replace(
      "{list}",
      hit!.unlockedTitles.slice(0, 4).join(", "),
    );
    const msg = t("toast.stageClearedNext", "en")
      .replace("{index}", String(hit!.cleared.index))
      .replace("{cleared}", hit!.cleared.title)
      .replace("{next}", hit!.next?.title ?? "")
      .replace("{opens}", unlocked);
    expect(msg).toMatch(/opens /);
    expect(msg).toMatch(/Living Device/);
    expect(msg).toMatch(/^Law:/);

    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/toast\.stageOpens/);
    expect(app).toMatch(/unlockedTitles\.slice\(0,\s*4\)/);
    expect(app).toMatch(/setNextUnlockToast/);
  });
});
