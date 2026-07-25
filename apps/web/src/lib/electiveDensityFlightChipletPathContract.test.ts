import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains, specialtyElectivesForWeakDomains } from "./domainLivingLabs";

const IDS = [
  "path.flight_time_ddr",
  "path.cdr_lock_time",
  "path.chiplet_ucie_bump",
  "path.chiplets_partition",
  "path.fsm_safe_default",
  "path.fsm_overlap_mealy",
  "path.noise_immunity_margin",
  "path.four_state_strength",
  "path.dont_care_x_prop",
  "path.resource_sharing",
  "path.shannon_cofactor_bdd",
  "path.lsd_uop_cache",
] as const;

const DOMAINS = [
  "boolean_algebra",
  "cmos",
  "digital_abstraction",
  "combinational_hdl",
  "sequential_timing",
  "fsm",
  "microarchitecture",
  "memory_systems",
  "interconnect",
  "computer_org",
] as const;

describe("elective density + flight/CDR/chiplet path depth", () => {
  it("prefs/electives dense; new items grade; store names flight/UCIe/LSD", () => {
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(Math.max(0, src.indexOf(id) - 40), src.indexOf(id) + 420), id).toMatch(
        /Living Device/,
      );
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const counts: Record<string, number> = {};
    for (const m of src.matchAll(/domainId:\s*"([^"]+)"/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(counts.interconnect).toBeGreaterThanOrEqual(36);
    expect(counts.computer_org).toBeGreaterThanOrEqual(49);
    expect(counts.fsm).toBeGreaterThanOrEqual(29);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(30);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(31);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(31);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(50);

    const dl = readFileSync(join(__dirname, "domainLivingLabs.ts"), "utf8");
    const prefAt = dl.indexOf("const DOMAIN_LAB_PREFERENCE");
    const elecAt = dl.indexOf("const DOMAIN_SPECIALTY_ELECTIVES");
    const prefBlock = dl.slice(prefAt, elecAt);
    const elecBlock = dl.slice(elecAt, elecAt + 3500);
    for (const key of DOMAINS) {
      const ps = prefBlock.indexOf(`${key}:`);
      const plb = prefBlock.indexOf("[", ps);
      const prb = prefBlock.indexOf("]", plb);
      const prefs = prefBlock.slice(plb, prb + 1).match(/sf\.[a-z0-9-]+/g) || [];
      expect(prefs.length, `pref ${key}`).toBeGreaterThanOrEqual(12);
      const es = elecBlock.indexOf(`${key}:`);
      const elb = elecBlock.indexOf("[", es);
      const erb = elecBlock.indexOf("]", elb);
      const elecs = elecBlock.slice(elb, erb + 1).match(/sf\.[a-z0-9-]+/g) || [];
      expect(elecs.length, `elec ${key}`).toBeGreaterThanOrEqual(6);
    }
    expect(
      livingLabsForWeakDomains(["fsm", "interconnect", "digital_abstraction"], 2).length,
    ).toBeGreaterThanOrEqual(5);
    expect(
      specialtyElectivesForWeakDomains(["boolean_algebra", "cmos", "microarchitecture"], 2).length,
    ).toBeGreaterThanOrEqual(5);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/flight-time|flight time|CDR lock|UCIe|chiplet|safe-default|noise-immunity|four-state|X-propagation|resource sharing|Shannon-cofactor|LSD|uop-cache/i);
    expect(store).toMatch(/specialty electives \(6\+|specialty electives/i);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 1, 11, 21, 31, 41, 61, 81, 101, 121, 141, 171, 201, 231, 261]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.flight_time_ddr");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "board flight time sets DQS-DQ skew budget; write-leveling compensates",
      ).ok,
    ).toBe(true);
  });
});
