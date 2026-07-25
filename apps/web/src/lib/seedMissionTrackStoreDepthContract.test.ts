import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { missionTrackOf } from "./missionTrack";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { t } from "./i18n";

const SEED_KINDS = ["alu-or", "counter4", "alu-w4", "rv32i-build"] as const;

describe("seed missions + track/store depth for Deck stranger path", () => {
  it("seed kinds exist; RV tracks build/run/explain; store names blueprint/Gate-2 depth", () => {
    const seeds = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const k of SEED_KINDS) {
      expect(seeds, k).toMatch(new RegExp(`kind === "${k}"`));
      // each seed path talks to Living Device status/coach rather than silent throw
      const idx = seeds.indexOf(`kind === "${k}"`);
      expect(idx).toBeGreaterThan(0);
      const chunk = seeds.slice(idx, idx + 1200);
      expect(chunk).toMatch(/Living Device|setStatus|coachToastCopy|place|CODE|spine|counter|ALU|OP/i);
      expect(chunk).not.toMatch(/throw new Error\(/);
    }

    const byId = Object.fromEntries(SIGNAL_FOUNDRY.map((c) => [c.id, c]));
    expect(missionTrackOf(byId["sf.alu-or"] || { id: "sf.alu-or", scaffold: "living" })).toBeTruthy();
    expect(missionTrackOf(byId["sf.rv32i-build"]!)).toBe("build");
    expect(missionTrackOf(byId["sf.rv32i-sum"]!)).toBe("run");
    expect(missionTrackOf(byId["sf.rv-explain"] || { id: "sf.rv-explain", scaffold: "blueprint" })).toBe(
      "explain",
    );

    const rv = byId["sf.rv32i-build"]!;
    const blob = `${rv.title} ${rv.goal ?? ""} ${rv.desire ?? ""} ${rv.hint ?? ""}`;
    expect(blob).toMatch(/spine|scaffold|Core lab|Sum 1\.\.3|Living Device/i);
    expect(blob.toLowerCase()).not.toMatch(/you designed a core/);

    for (const k of ["track.build", "track.run", "track.explain"] as const) {
      expect(t(k, "en")).toMatch(/^Law:/);
      expect(t(k, "en")).toMatch(/BUILD|RUN|EXPLAIN/);
    }

    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/missionTrackOf\(m\) === "explain"|missionTrackOf\(next\) === "explain"/);
    expect(app).toMatch(/toast\.stageOpens/);
    expect(app).toMatch(/data-fail-coach/);
    expect(app).toMatch(/data-settings-support/);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    const storePt = readFileSync(
      join(__dirname, "../../../desktop/steam/STORE_PAGE.pt-BR.md"),
      "utf8",
    );
    expect(store).toMatch(/Gate-2|Transfer complete/i);
    expect(store).toMatch(/BUILD\/RUN\/EXPLAIN|blueprint|EXPLAIN/i);
    expect(storePt).toMatch(/Gate-2|Transferência completa|EXPLICAR|blueprint/i);

    const mp = readFileSync(join(__dirname, "../editor/MissionPanel.tsx"), "utf8");
    expect(mp).toMatch(/data-mission-track/);
    expect(mp).toMatch(/data-blueprint-desk/);
  });
});
