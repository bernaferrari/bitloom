import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const IDS = [
  "path.kmap_prime_essential",
  "path.sop_pos_dual",
  "path.fsm_reset_release_sync",
  "path.fsm_priority_arc",
  "path.full_case_parallel",
  "path.operator_sharing_mux",
  "path.vol_voh_chain",
  "path.z_state_pull",
  "path.multi_cycle_exception",
  "path.false_path_exception",
  "path.transmission_gate_levels",
  "path.skid_elastic_slot",
] as const;

describe("thin-domain foundation path depth + store/FAQ foundation tokens", () => {
  it("items grade; store+FAQ name setup/hold and ratioed/forwarding; thin domains rise", () => {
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
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(35);
    expect(counts.fsm).toBeGreaterThanOrEqual(35);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(35);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(36);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(38);
    expect(counts.cmos).toBeGreaterThanOrEqual(39);
    expect(counts.interconnect).toBeGreaterThanOrEqual(39);
    // keep microarch from totally dominating forever — still allow depth
    expect(counts.microarchitecture / counts.boolean_algebra).toBeLessThan(2.2);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/setup\/hold race|Mealy\/Moore I\/O|sign-extend vs zero|De Morgan|byte-enable|virt→phys|ready\/valid fire|noise margin|ratioed|forwarding vs stall|CLA generate\/propagate|CLA G\/P/i);

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Gate-2 transfer catalog lives|Depth themes|Living Device/i);
    expect(gate2TransferCatalog("en")).toMatch(/setup\/hold race|Mealy\/Moore I\/O|sign-extend|De Morgan|byte-enable|virt→phys|ready\/valid|noise margin|ratioed|forwarding vs stall|CLA/i);
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);
    expect((mit.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length).toBe(0);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 5, 15, 25, 35, 45, 65, 85, 105, 125, 145, 175, 205, 235, 265]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.kmap_prime_essential");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "essential prime covers a minterm no other prime covers so it must appear in every minimal cover",
      ).ok,
    ).toBe(true);
  });
});
