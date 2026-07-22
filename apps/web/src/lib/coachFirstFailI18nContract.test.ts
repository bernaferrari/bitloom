
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { coachFirstFail, coachFirstFailKey, missionById, checkMission } from "./missions";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const mp = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("coachFirstFail + mission chrome i18n", () => {
  it("returns localized coach lines and keys", () => {
    const m = missionById("sf.blink")!;
    const check = checkMission(
      m,
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        { id: "y", typeId: "C-OUTPUT", x: 80, y: 0, label: "Y" },
      ] as never[],
      [] as never[],
    );
    expect(coachFirstFailKey(check, m)).toBe("coach.blinkNot");
    expect(coachFirstFail(check, m, "en").toLowerCase()).toMatch(/not|first light/);
    expect(coachFirstFail(check, m, "pt-BR")).toMatch(/NOT|Primeira luz|pino/i);
    expect(t("coach.budgetBroke", "pt-BR")).toMatch(/Orçamento|ponte/i);
  });

  it("MissionPanel + Home teaching chrome use t()", () => {
    expect(mp).toMatch(/mission\.predBeforeTest/);
    expect(mp).toMatch(/mission\.teachingNotesPh/);
    expect(home).toMatch(/home\.whyCs|home\.fourWeek|home\.certification/);
  });
});
