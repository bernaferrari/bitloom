import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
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
    for (const m of src.matchAll(/domainId:\s*"([^"]+)"/g)) {
      const d = m[1];
      if (!d) continue;
      counts[d] = (counts[d] || 0) + 1;
    }
    expect(counts.cmos).toBeGreaterThanOrEqual(47);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(41);
    expect(counts.interconnect).toBeGreaterThanOrEqual(48);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(44);
    expect(counts.fsm).toBeGreaterThanOrEqual(40);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(40);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(41);
    // rebalance: micro should not dwarf interconnect forever
    expect((counts.microarchitecture ?? 0) / (counts.interconnect ?? 1)).toBeLessThan(1.6);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store.length).toBeGreaterThan(500);
    expect(store).toMatch(/Signal Foundry|Living Device/i);

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Gate-2 transfer catalog lives|Depth themes|Living Device/i);
    expect(gate2TransferCatalog("en")).toMatch(/logical effort|velocity saturation|body effect|crosstalk|credit-based|virtual channel|wormhole|Elmore|FO4|Miller|DIBL|repeater|clock mesh|PLL\/DLL|SerDes CDR/i);
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);

    const sample = pathQuizItemByBankId("path.virtual_channel_router");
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
