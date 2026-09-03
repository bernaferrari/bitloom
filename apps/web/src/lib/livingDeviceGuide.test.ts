import { describe, expect, it } from "vitest";
import { demandProfile } from "./demandDial";
import { sampleLivingDevice } from "./livingDevice";
import { livingDeviceGuide } from "./livingDeviceGuide";
import { computeExecutedTraceThroughput } from "./throughput";

function living(partial: Parameters<typeof sampleLivingDevice>[0]) {
  return sampleLivingDevice(partial);
}

function throughput(cps: number) {
  return computeExecutedTraceThroughput({ executedCycles: 1, declaredClockHz: cps, gateCount: 8 });
}

describe("livingDeviceGuide", () => {
  it("keeps the synthetic Play first-light alias quiet", () => {
    expect(
      livingDeviceGuide({
        locale: "en",
        living: living({
          profile: demandProfile(1),
          emitters: [],
          values: {},
          simRunning: true,
          throughput: throughput(10),
        }),
        demandLevel: 1,
        simRunning: true,
        missionId: "play.first-light",
        seen: new Set(),
      }),
    ).toBeNull();
  });

  it("celebrates glow, guides starve/seal, then stamp inventory", () => {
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
        throughput: throughput(10),
      }),
      demandLevel: 0,
      simRunning: true,
      missionId: "sf.blink",
      seen,
    });
    expect(glow?.kind).toBe("first_glow");
    seen.add(glow!.kind);

    const starved = livingDeviceGuide({
      locale: "pt-BR",
      living: living({
        profile: demandProfile(1),
        emitters: baseEmitters.slice(0, 1),
        values,
        simRunning: true,
        throughput: throughput(10),
      }),
      demandLevel: 1,
      simRunning: true,
      missionId: "sf.mux21",
      seen,
    });
    expect(starved?.kind).toBe("starved_fabric");
    seen.add(starved!.kind);

    const chipStarve = livingDeviceGuide({
      locale: "en",
      living: living({
        profile: demandProfile(3),
        emitters: baseEmitters,
        values,
        simRunning: true,
        throughput: throughput(60),
        board: { emitters: 8, sealedChips: 0, moduleDefs: 0 },
      }),
      demandLevel: 3,
      simRunning: true,
      missionId: "sf.mux21",
      seen,
    });
    expect(chipStarve?.kind).toBe("starved_chips");
    seen.add(chipStarve!.kind);

    const flowing = livingDeviceGuide({
      locale: "en",
      living: living({
        profile: demandProfile(1),
        emitters: baseEmitters,
        values,
        simRunning: true,
        throughput: throughput(60),
      }),
      demandLevel: 1,
      simRunning: true,
      missionId: "sf.mux21",
      seen,
    });
    expect(flowing?.kind).toBe("flowing_seal");
    seen.add(flowing!.kind);

    const stamp = livingDeviceGuide({
      locale: "en",
      living: living({
        profile: demandProfile(1),
        emitters: baseEmitters,
        values,
        simRunning: true,
        throughput: throughput(60),
      }),
      demandLevel: 1,
      simRunning: true,
      moduleCount: 2,
      missionId: "sf.mux21",
      seen,
    });
    expect(stamp?.kind).toBe("stamp_inventory");
    expect(stamp?.blurb).toMatch(/stamp|board|inventory/i);
  });
});
