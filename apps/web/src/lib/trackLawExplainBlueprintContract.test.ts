import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";
import { missionTrackOf } from "./missionTrack";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";

describe("track Law prefixes + explain opens blueprint desk", () => {
  it("BUILD/RUN/EXPLAIN tips lead with Law/Lei; explain missions force blueprint mode", () => {
    for (const k of ["track.build", "track.run", "track.explain"] as const) {
      expect(t(k, "en"), k).toMatch(/^Law:/);
      expect(t(k, "pt-BR"), k).toMatch(/^Lei:/);
      expect(t(k, "en"), k).toMatch(/Living Device/);
      expect(t(k, "pt-BR"), k).toMatch(/Dispositivo Vivo/);
    }
    expect(t("track.build", "en")).toMatch(/BUILD/);
    expect(t("track.run", "en")).toMatch(/RUN/);
    expect(t("track.explain", "en")).toMatch(/EXPLAIN/);
    expect(t("track.build", "pt-BR")).toMatch(/MONTAR/);
    expect(t("track.run", "pt-BR")).toMatch(/RODAR/);
    expect(t("track.explain", "pt-BR")).toMatch(/EXPLICAR/);

    const explain = SIGNAL_FOUNDRY.find((c) => c.id === "sf.rv-explain") || {
      id: "sf.rv-explain",
      scaffold: "blueprint",
      title: "Explain",
    };
    expect(missionTrackOf(explain)).toBe("explain");
    expect(missionTrackOf({ id: "sf.rv32i-build", scaffold: "living", title: "Assemble" })).toBe(
      "build",
    );
    expect(missionTrackOf({ id: "sf.rv32i-sum", kind: "commission", title: "Core lab" })).toBe(
      "run",
    );

    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/missionTrackOf\(m\) === "explain"|missionTrackOf\(next\) === "explain"/);
    expect(app).toMatch(/setBlueprintMode\([\s\S]*explain/);
    expect(app).toMatch(/data-lab-hint-track-kind|data-mission-track|missionTrackOf/);

    const mp = readFileSync(join(__dirname, "../editor/MissionPanel.tsx"), "utf8");
    expect(mp).toMatch(/data-mission-track/);
    expect(mp).toMatch(/data-blueprint-desk/);
  });
});
