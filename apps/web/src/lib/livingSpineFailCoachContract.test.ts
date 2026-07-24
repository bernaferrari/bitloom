import { describe, expect, it } from "vitest";
import { coachFirstFailKey, type MissionCheck } from "./missions";
import { t } from "./i18n";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { missionById } from "./missions";

const fail: MissionCheck = {
  ok: false,
  missingInputs: [],
  missingOutputs: [],
  rows: [],
  passed: 0,
  total: 1,
  message: "structure incomplete · Living Device",
};

const EXPECT: Record<string, string> = {
  "sf.two-ff": "coach.twoFlopSync",
  "sf.or-cover": "coach.kmapOr",
  "sf.forward-mux": "coach.forwarding",
  "sf.wb-mux": "coach.forwarding",
  "sf.load-use-stall": "coach.pipeline",
  "sf.stall-tax": "coach.pipeline",
  "sf.ready-valid": "coach.handshake",
  "sf.tag-hit": "coach.cacheHit",
};

describe("living spine fail coaches", () => {
  it("maps late living labPath fails to MIT coach keys", () => {
    for (const [id, key] of Object.entries(EXPECT)) {
      const m = missionById(id)!;
      expect(coachFirstFailKey(fail, m), id).toBe(key);
      expect(t(key as never, "en")).toMatch(/Living Device/i);
      expect(t(key as never, "pt-BR").length).toBeGreaterThan(20);
    }
  });

  it("every living labPath mission has a non-empty fail coach key", () => {
    const missing: string[] = [];
    for (const st of CURRICULUM_STAGES) {
      for (const id of st.labPath ?? []) {
        const m = missionById(id);
        if (!m || m.scaffold !== "living") continue;
        const k = coachFirstFailKey(fail, m);
        if (!k) missing.push(id);
      }
    }
    expect(missing, missing.join(",")).toEqual([]);
  });
});
