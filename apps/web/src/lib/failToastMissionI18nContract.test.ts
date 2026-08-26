import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { missionCopy, scaffoldHintCopy } from "./missionCopy";
import { buildScaffoldHint, missionById } from "./missions";

describe("fail toast mission title + scaffold status i18n", () => {
  it("fail toast uses missionCopy title and scaffoldHintCopy on recovery", () => {
    const mission = missionById("sf.blink")!;
    expect(missionCopy(mission.id, "pt-BR", mission).title).toMatch(/Primeira luz|luz/i);
    const en = buildScaffoldHint(mission);
    expect(scaffoldHintCopy(mission.id, "pt-BR", en)).not.toBe(en);
    expect(t("fail.bridgeCollapses", "pt-BR").length).toBeGreaterThan(3);
  });
});
