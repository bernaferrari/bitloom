import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { demandProfile } from "./demandDial";
import { sampleLivingDevice } from "./livingDevice";
import { livingDeviceGuide } from "./livingDeviceGuide";
import { computeExecutedTraceThroughput } from "./throughput";

const KEYS = [
  "living.coachFirstGlowGoal",
  "living.coachFirstGlowBlurb",
  "living.demandRaise",
  "living.raiseDemandGuideBlurb",
  "living.coachStarvedGoal",
  "living.coachStarvedBlurb",
  "living.coachFlowingGoal",
  "living.coachFlowingBlurb",
  "living.stampGuideGoal",
  "living.stampGuideBlurb",
  "living.idleGuideGoal",
  "living.idleGuideBlurb",
  "living.demandRaiseAria",
  "living.demandEaseAria",
  "living.demandEase",
  "living.demandLabel",
  "living.demandMet",
  "living.demandStarved",
] as const;

describe("Living Device guide + demand chrome Law-prefix", () => {
  it("guide/demand stranger strings lead with Law/Lei and name Living Device", () => {
    for (const key of KEYS) {
      const en = t(key as any, "en");
      const pt = t(key as any, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    const tip = livingDeviceGuide({
      locale: "en",
      living: sampleLivingDevice({
        profile: demandProfile(0),
        emitters: [{ id: "led0", typeId: "C-LED", x: 0, y: 0, nodeKey: "led0.a" }],
        values: { "led0.a": "1" },
        simRunning: true,
        throughput: computeExecutedTraceThroughput({
          executedCycles: 1,
          declaredClockHz: 10,
          gateCount: 1,
        }),
      }),
      demandLevel: 0,
      simRunning: true,
      seen: new Set(),
      missionId: "sf.blink",
    });
    expect(tip?.kind).toBe("first_glow");
    expect(tip?.goal).toMatch(/board|lamps/i);
    expect(tip?.blurb).toMatch(/board|lamps/i);
  });
});
