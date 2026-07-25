import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

const IDS = [
  "path.fo4_delay",
  "path.elmore_wire",
  "path.dibl_stack",
  "path.ocv_crpr",
  "path.min_max_delay",
  "path.contamination_tcd",
  "path.lvds_diff_pair",
  "path.repeater_insertion",
  "path.ttl_lvcmos_levels",
  "path.fanout_of_4_budget",
  "path.move_elim_zeroing",
  "path.rob_lsq_full",
] as const;

describe("FO4/Elmore/OCV/LVDS path depth (no FAQ wall growth)", () => {
  it("items grade; store+stages name them; prefs denser; FAQs stay single-catalog", () => {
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
    expect(counts.cmos).toBeGreaterThanOrEqual(22);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(25);
    expect(counts.interconnect).toBeGreaterThanOrEqual(19);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(17);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(18);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(42);
    expect(counts.computer_org).toBeGreaterThanOrEqual(33);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/FO4|Elmore|OCV|CRPR|LVDS|contamination|repeater|ROB\/LSQ|move-elimination/i);

    const stages = readFileSync(join(__dirname, "curriculumStages.ts"), "utf8");
    for (const sid of ["boolean", "sequential", "width", "structure", "pipeline"] as const) {
      const at = stages.indexOf(`id: "${sid}"`);
      const chunk = stages.slice(at, at + 4500);
      expect(chunk, sid).toMatch(/Living Device/);
      expect(chunk, sid).toMatch(/FO4|Elmore|OCV|LVDS|ROB\/LSQ|contamination|DIBL|repeater/i);
    }

    const faq = readFileSync(join(__dirname, "supportFaq.ts"), "utf8");
    const mitA = faq.match(/id:\s*"mit",\s*q:\s*"[^"]+",\s*a:\s*"([^"]*)"/)?.[1] || "";
    expect((mitA.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);
    expect((mitA.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length).toBe(0);

    const dl = readFileSync(join(__dirname, "domainLivingLabs.ts"), "utf8");
    const prefAt = dl.indexOf("const DOMAIN_LAB_PREFERENCE");
    const elecAt = dl.indexOf("const DOMAIN_SPECIALTY_ELECTIVES");
    const prefBlock = dl.slice(prefAt, elecAt);
    for (const key of ["sequential_timing", "interconnect", "memory_systems"] as const) {
      const cs = prefBlock.indexOf(`${key}:`);
      const lb = prefBlock.indexOf("[", cs);
      const rb = prefBlock.indexOf("]", lb);
      const labs = prefBlock.slice(lb, rb + 1).match(/sf\.[a-z0-9-]+/g) || [];
      expect(labs.length, key).toBeGreaterThanOrEqual(11);
    }
    expect(
      livingLabsForWeakDomains(["sequential_timing", "interconnect", "memory_systems"], 2).length,
    ).toBeGreaterThanOrEqual(5);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [1, 11, 21, 31, 41, 51, 71, 91, 111, 131, 151, 181, 211, 241, 271]) {
      sample = generatePathQuiz(seed, 220).find((i) => i.bankId === "path.fo4_delay");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "FO4 fanout-of-4 inverter delay is a process-normalized yardstick for path budgets",
      ).ok,
    ).toBe(true);
  });
});
