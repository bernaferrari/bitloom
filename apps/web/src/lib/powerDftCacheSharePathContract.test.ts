import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains, specialtyElectivesForWeakDomains } from "./domainLivingLabs";
import { t } from "./i18n";

const IDS = [
  "path.power_gating",
  "path.ir_drop_em",
  "path.quine_mccluskey",
  "path.jtag_boundary",
  "path.lfsr_bist",
  "path.write_buffer",
  "path.critical_word_first",
  "path.vipt_alias",
  "path.true_sharing",
  "path.loop_unroll_buffer",
  "path.ground_bounce",
  "path.safe_fsm_encoding",
] as const;

describe("power/DFT/cache-share path + dense living-lab prefs", () => {
  it("items grade; prefs/electives dense; FAQs/store/softlock tip name transfer", () => {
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
    expect(counts.cmos).toBeGreaterThanOrEqual(12);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(12);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(33);
    expect(counts.computer_org).toBeGreaterThanOrEqual(23);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(36);
    expect(counts.interconnect).toBeGreaterThanOrEqual(11);
    expect(counts.fsm).toBeGreaterThanOrEqual(11);

    const dl = readFileSync(join(__dirname, "domainLivingLabs.ts"), "utf8");
    const prefAt = dl.indexOf("const DOMAIN_LAB_PREFERENCE");
    const elecAt = dl.indexOf("const DOMAIN_SPECIALTY_ELECTIVES");
    const prefBlock = dl.slice(prefAt, elecAt);
    const elecBlock = dl.slice(elecAt, elecAt + 2500);
    for (const key of [
      "boolean_algebra",
      "digital_abstraction",
      "cmos",
      "combinational_hdl",
      "sequential_timing",
      "fsm",
      "microarchitecture",
      "memory_systems",
      "interconnect",
      "computer_org",
    ] as const) {
      const ps = prefBlock.indexOf(`${key}:`);
      const plb = prefBlock.indexOf("[", ps);
      const prb = prefBlock.indexOf("]", plb);
      const prefs = prefBlock.slice(plb, prb + 1).match(/sf\.[a-z0-9-]+/g) || [];
      expect(prefs.length, `pref ${key}`).toBeGreaterThanOrEqual(9);
      const es = elecBlock.indexOf(`${key}:`);
      const elb = elecBlock.indexOf("[", es);
      const erb = elecBlock.indexOf("]", elb);
      const elecs = elecBlock.slice(elb, erb + 1).match(/sf\.[a-z0-9-]+/g) || [];
      expect(elecs.length, `elec ${key}`).toBeGreaterThanOrEqual(4);
    }
    expect(
      livingLabsForWeakDomains(
        ["digital_abstraction", "memory_systems", "interconnect", "cmos"],
        2,
      ).length,
    ).toBeGreaterThanOrEqual(6);
    expect(
      specialtyElectivesForWeakDomains(["boolean_algebra", "microarchitecture", "fsm"], 2).length,
    ).toBeGreaterThanOrEqual(4);

    for (const id of ["mit", "pathChoice", "emptyEndgame", "softlock", "factory"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(/power gating|JTAG|Quine|write buffer|VIPT|true vs false|softlock/i);
    }

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/power gating|JTAG|Quine|write buffer|VIPT|true vs false/i);

    expect(t("settings.softlockTipGoal", "en")).toMatch(/specialty electives|living labs/i);
    expect(t("settings.softlockTipGoal", "pt-BR")).toMatch(/eletivas|labs vivos/i);
    expect(t("settings.softlockTipSupport", "en")).toMatch(/export backup|specialty electives/i);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [9, 21, 33, 45, 57, 69, 81, 93, 105, 129, 157, 189, 225, 261, 301]) {
      sample = generatePathQuiz(seed, 200).find((i) => i.bankId === "path.power_gating");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "power gating uses sleep header transistors to cut leakage; retention must survive wake",
      ).ok,
    ).toBe(true);
  });
});
