import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCpiSnap } from "./cpiCoach";
import { buildDatapathSnap } from "./datapathCoach";
import { missionWantsPinValues } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));
const cpi = readFileSync(join(here, "./cpiCoach.ts"), "utf8");
const dp = readFileSync(join(here, "./datapathCoach.ts"), "utf8");

describe("CPI hazards + single-cycle datapath on Living Device", () => {
  it("names stalls/CPI formula and five single-cycle jobs", () => {
    const ideal = buildCpiSnap("ideal", "en");
    expect(ideal.cpi).toBe(1);
    expect(ideal.blurb).toMatch(/Living Device/i);
    expect(ideal.formula).toMatch(/Living Device/i);
    const load = buildCpiSnap("load_use", "en");
    expect(load.stallCycles).toBeGreaterThan(0);
    expect(load.blurb).toMatch(/Living Device|stall|bubble|load-use/i);
    const mix = buildCpiSnap("mixed", "en");
    expect(mix.blurb).toMatch(/Living Device/i);
    expect(buildCpiSnap("branch_mispred", "pt-BR").blurb).toMatch(/Dispositivo Vivo/i);

    const add = buildDatapathSnap("add", "en");
    expect(add.blurb).toMatch(/Living Device/i);
    expect(add.takeaway).toMatch(/Living Device|five jobs|clock/i);
    const lw = buildDatapathSnap("lw", "en");
    expect(lw.blurb).toMatch(/Living Device|DMEM|address/i);
    const beq = buildDatapathSnap("beq", "en");
    expect(beq.takeaway).toMatch(/Living Device|Next-PC|hazard|mux/i);
    expect(buildDatapathSnap("sw", "pt-BR").blurb).toMatch(/Dispositivo Vivo/i);

    expect(missionWantsPinValues({ id: "sf.rv32i-build" })).toBe(true);
    expect(cpi).toMatch(/Living Device/);
    expect(dp).toMatch(/Living Device/);
  });
});
