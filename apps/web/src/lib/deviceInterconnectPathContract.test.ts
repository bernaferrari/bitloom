import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const IDS = [
  "path.velocity_saturation",
  "path.body_effect_vth",
  "path.dibl_barrier",
  "path.fo4_inverter_delay",
  "path.miller_capacitance",
  "path.crosstalk_victim",
  "path.elmore_wire_delay",
  "path.repeater_insertion",
  "path.credit_flow_control",
  "path.virtual_channel_router",
  "path.wormhole_routing",
  "path.clock_mesh_tree",
  "path.pll_dll_lock",
  "path.serdes_cdr_lock",
  "path.srt_division_radix",
  "path.unate_recursive_cover",
] as const;

describe("device/interconnect path depth + FAQ logical-effort tokens", () => {
  it("items grade; store+FAQ name velocity/VC/wormhole/Elmore; thin domains rise", () => {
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
    expect(counts.cmos).toBeGreaterThanOrEqual(47);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(41);
    expect(counts.interconnect).toBeGreaterThanOrEqual(48);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(44);
    expect(counts.fsm).toBeGreaterThanOrEqual(40);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(40);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(41);
    // rebalance: micro should not dwarf interconnect forever
    expect(counts.microarchitecture / counts.interconnect).toBeLessThan(1.6);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/velocity saturation|body effect|DIBL|FO4|Miller|crosstalk|Elmore|repeater|credit-based|virtual channel|wormhole|clock mesh|PLL\/DLL|SerDes CDR/i);

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Gate-2 transfer catalog lives|Depth themes|Living Device/i);
    expect(gate2TransferCatalog("en")).toMatch(/logical effort|velocity saturation|body effect|crosstalk|credit-based|virtual channel|wormhole|Elmore|FO4|Miller|DIBL|repeater|clock mesh|PLL\/DLL|SerDes CDR/i);
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 7, 17, 27, 37, 47, 67, 87, 107, 127, 147, 177, 207, 237, 267]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.virtual_channel_router");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "virtual channels multiplex one physical link and avoid HOL blocking from a single queue",
      ).ok,
    ).toBe(true);
  });
});
