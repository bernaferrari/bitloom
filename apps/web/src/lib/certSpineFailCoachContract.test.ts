import { describe, expect, it } from "vitest";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { coachFirstFailKey, missionById, type MissionCheck } from "./missions";
import { t } from "./i18n";
import { hasPrimaryAssembleCoach } from "./firstHour";

const fail: MissionCheck = {
  ok: false,
  missingInputs: [],
  missingOutputs: [],
  rows: [],
  passed: 0,
  total: 1,
  message: "structure incomplete · Living Device",
};

describe("cert spine fail coaches + assemble chrome", () => {
  it("every certification capsule has fail coach key and assemble coach chrome", () => {
    const missing: string[] = [];
    for (const id of CERTIFICATION_CAPSULE_IDS) {
      const m = missionById(id);
      if (!m) {
        missing.push(`${id}:mission`);
        continue;
      }
      const k = coachFirstFailKey(fail, m);
      if (!k) missing.push(`${id}:failCoach`);
      else {
        const en = t(k as never, "en");
        if (en.length < 8) missing.push(`${id}:short:${k}`);
      }
      if (!hasPrimaryAssembleCoach(id) && m.scaffold !== "blueprint") {
        // blueprint oral still shows assist; living/predict/timed need assemble chrome
        if (m.scaffold === "living" || m.scaffold === "predict" || m.scaffold === "timed") {
          missing.push(`${id}:assemble`);
        }
      }
    }
    expect(missing, missing.join(" | ")).toEqual([]);
  });
});
