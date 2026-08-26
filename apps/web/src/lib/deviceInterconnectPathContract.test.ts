import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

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
    for (const id of IDS) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Gate-2 transfer catalog lives|Depth themes|Living Device/i);
    expect(gate2TransferCatalog("en")).toMatch(
      /logical effort|velocity saturation|body effect|crosstalk|credit-based|virtual channel|wormhole|Elmore|FO4|Miller|DIBL|repeater|clock mesh|PLL\/DLL|SerDes CDR/i,
    );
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
