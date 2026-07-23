import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("pipeline coaches keep factory honesty", () => {
  it("pipeline/title/body/pathSynth/branch name hazards plus Make Chip or Living Device", () => {
    expect(t("coach.pipeline", "en")).toMatch(/Make Chip|hazard|CPI/i);
    expect(t("coach.pipeline", "pt-BR")).toMatch(/Make Chip|hazard|CPI/i);
    expect(t("coach.pipeBody", "en")).toMatch(/Living Device|CPI|hazard/i);
    expect(t("coach.pipeBody", "pt-BR")).toMatch(/Dispositivo Vivo|CPI|hazard/i);
    expect(t("coach.pipeTitle", "en")).toMatch(/factory|chips|CPI|hazard/i);
    expect(t("coach.pathSynth", "en")).toMatch(/seal|hazard|Blueprint|ALU/i);
    expect(t("coach.branchPc", "en")).toMatch(/Living Device|TAKEN|PC/i);
    expect(t("coach.branchPc", "pt-BR")).toMatch(/Dispositivo Vivo|TAKEN|PC/i);
  });
});
