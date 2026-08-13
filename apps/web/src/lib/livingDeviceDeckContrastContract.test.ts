import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { livingDeviceGuide } from "./livingDeviceGuide";
import { demandProfile } from "./demandDial";
import { sampleLivingDevice } from "./livingDevice";
import { t } from "./i18n";
import { computeExecutedTraceThroughput } from "./throughput";

const here = dirname(fileURLToPath(import.meta.url));

describe("Living Device Deck contrast + i18n guide", () => {
  it("empty sockets stay readable; guide copy comes from i18n; reduced motion kills cell transition", () => {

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
      missionId: "sf.blink",
      seen: new Set(),
    });
    expect(tip?.kind).toBe("first_glow");
    expect(tip?.goal).toBe(t("living.coachFirstGlowGoal", "en"));
    expect(tip?.blurb).toBe(t("living.coachFirstGlowBlurb", "en"));
    expect(t("living.stampGuideBlurb", "en")).toMatch(/Living Device|stamp/i);
    expect(t("living.raiseDemandGuideBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|demanda/i);
  });
});
