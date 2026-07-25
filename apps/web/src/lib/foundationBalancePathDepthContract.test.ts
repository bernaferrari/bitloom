import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

const IDS = [
  "path.maxterm_pos",
  "path.two_level_multilevel",
  "path.shannon_expand",
  "path.valid_drive_levels",
  "path.timing_diagram_edges",
  "path.mealy_moore_latency",
  "path.static_cmos_rail",
  "path.wire_rc_delay",
  "path.spatial_temporal",
  "path.write_through_back",
  "path.amat_equation",
  "path.cpi_equation",
  "path.compulsory_conflict",
  "path.hazard_detection_unit",
] as const;

describe("foundation-balance path depth (AMAT/locality/boolean duals)", () => {
  it("foundation items grade; domain floors rise; FAQs/store/stages name AMAT/locality", () => {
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
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(11);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(10);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(10);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(10);
    expect(counts.fsm).toBeGreaterThanOrEqual(10);
    expect(counts.cmos).toBeGreaterThanOrEqual(10);
    expect(counts.interconnect).toBeGreaterThanOrEqual(10);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(27);
    expect(counts.computer_org).toBeGreaterThanOrEqual(19);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(33);

    for (const id of ["mit", "pathChoice", "emptyEndgame", "factory"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(/AMAT|spatial|write-through|compulsory|maxterm|two-level/i);
    }

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/AMAT|spatial|write-through|compulsory|maxterm|two-level/i);

    const stages = readFileSync(join(__dirname, "curriculumStages.ts"), "utf8");
    for (const sid of ["boolean", "width", "structure", "rv32i_build"] as const) {
      const at = stages.indexOf(`id: "${sid}"`);
      const chunk = stages.slice(at, at + 2600);
      expect(chunk, sid).toMatch(/Living Device/);
      expect(chunk, sid).toMatch(/maxterm|AMAT|write-through|CPI equation|locality|compulsory/i);
    }

    expect(
      livingLabsForWeakDomains(
        ["digital_abstraction", "memory_systems", "interconnect", "boolean_algebra"],
        2,
      ).length,
    ).toBeGreaterThanOrEqual(6);

    const sample =
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.amat_equation");
          if (hit) return hit;
        }
        return undefined;
      })() ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.amat_equation");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "AMAT equals hit time plus miss rate times miss penalty; each term has a knob",
      ).ok,
    ).toBe(true);
  });
});
