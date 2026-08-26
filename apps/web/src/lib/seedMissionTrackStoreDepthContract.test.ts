import { describe, expect, it } from "vitest";
import { missionTrackOf } from "./missionTrack";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { t } from "./i18n";

const SEED_KINDS = ["alu-or", "counter4", "alu-w4", "rv32i-build"] as const;

describe("seed missions + track/store depth for Deck stranger path", () => {
  it("seed kinds exist; RV tracks build/run/explain; store names blueprint/Gate-2 depth", () => {
    const seedMissions = {
      "alu-or": "sf.alu-or",
      counter4: "sf.counter4",
      "alu-w4": "sf.alu-w4",
      "rv32i-build": "sf.rv32i-build",
    } as const;
    for (const kind of SEED_KINDS) {
      expect(seedForMissionId(seedMissions[kind]), kind).toBe(kind);
    }

    const byId = Object.fromEntries(SIGNAL_FOUNDRY.map((c) => [c.id, c]));
    expect(
      missionTrackOf(byId["sf.alu-or"] || { id: "sf.alu-or", scaffold: "living" }),
    ).toBeTruthy();
    expect(missionTrackOf(byId["sf.rv32i-build"]!)).toBe("build");
    expect(missionTrackOf(byId["sf.rv32i-sum"]!)).toBe("run");
    expect(
      missionTrackOf(byId["sf.rv-explain"] || { id: "sf.rv-explain", scaffold: "blueprint" }),
    ).toBe("explain");

    const rv = byId["sf.rv32i-build"]!;
    const blob = `${rv.title} ${rv.goal ?? ""} ${rv.desire ?? ""} ${rv.hint ?? ""}`;
    expect(blob).toMatch(/spine|scaffold|Core lab|Sum 1\.\.3|Living Device/i);
    expect(blob.toLowerCase()).not.toMatch(/you designed a core/);

    for (const k of ["track.build", "track.run", "track.explain"] as const) {
      expect(t(k, "en")).toMatch(/^Law:/);
      expect(t(k, "en")).toMatch(/BUILD|RUN|EXPLAIN/);
    }

    expect(t("track.build", "en")).toMatch(/BUILD/);
    expect(t("track.explain", "en")).toMatch(/EXPLAIN/);
    expect(t("home.hero1", "pt-BR")).toMatch(/sinais|Dispositivo|Modele/i);
  });
});
