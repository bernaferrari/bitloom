import { describe, expect, it } from "vitest";
import { demandProfile } from "./demandDial";
import { sampleLivingDevice } from "./livingDevice";
import { livingDeviceGuide } from "./livingDeviceGuide";

function living(partial: Parameters<typeof sampleLivingDevice>[0]) {
  return sampleLivingDevice(partial);
}

describe("livingDeviceGuide", () => {
  it("celebrates first glow then guides starve and seal without spamming", () => {
    const seen = new Set<string>();
    const baseEmitters = Array.from({ length: 8 }, (_, i) => ({
      id: `led${i}`,
      typeId: "C-LED" as const,
      x: i,
      y: 0,
      nodeKey: `led${i}.a`,
    }));
    const values = Object.fromEntries(baseEmitters.map((e) => [e.nodeKey!, "1"]));

    const glow = livingDeviceGuide({
      locale: "en",
      living: living({
        profile: demandProfile(0),
        emitters: baseEmitters.slice(0, 1),
        values: { "led0.a": "1" },
        simRunning: true,
        cps: 10,
      }),
      demandLevel: 0,
      simRunning: true,
      missionId: "sf.blink",
      seen,
    });
    expect(glow?.kind).toBe("first_glow");
    seen.add(glow!.kind);

    // First-hour stays quiet for starve spam
    const quiet = livingDeviceGuide({
      locale: "en",
      living: living({
        profile: demandProfile(2),
        emitters: baseEmitters.slice(0, 2),
        values,
        simRunning: true,
        cps: 10,
      }),
      demandLevel: 2,
      simRunning: true,
      missionId: "sf.blink",
      seen,
    });
    expect(quiet).toBeNull();

    const starved = livingDeviceGuide({
      locale: "pt-BR",
      living: living({
        profile: demandProfile(2),
        emitters: baseEmitters.slice(0, 2),
        values,
        simRunning: true,
        cps: 10,
      }),
      demandLevel: 2,
      simRunning: true,
      missionId: "sf.mux21",
      seen,
    });
    expect(starved?.kind).toBe("starved_fabric");
    expect(starved?.blurb).toMatch(/LED|Make Chip|tecido|carimb/i);
    seen.add(starved!.kind);

    const flowing = livingDeviceGuide({
      locale: "en",
      living: living({
        profile: demandProfile(1),
        emitters: baseEmitters,
        values,
        simRunning: true,
        cps: 60,
      }),
      demandLevel: 1,
      simRunning: true,
      missionId: "sf.mux21",
      seen,
    });
    expect(flowing?.kind).toBe("flowing_seal");
    expect(flowing?.blurb).toMatch(/Make Chip/i);
  });
});
