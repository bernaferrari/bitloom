import { describe, expect, it } from "vitest";
import { pathQuizBankIds, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems } from "./supportFaq";

const IDS = [
  "path.setup_hold_race",
  "path.mealy_moore_io_contract",
  "path.sign_extend_vs_zero",
  "path.demorgan_bubble_push",
  "path.byte_enable_store",
  "path.virt_phys_translate",
  "path.ready_valid_fire",
  "path.static_noise_margin",
  "path.ratioed_vs_complementary",
  "path.forwarding_vs_stall",
  "path.cla_gp_terms",
  "path.mealy_moore_latency_port",
] as const;

function domainCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const id of pathQuizBankIds()) {
    const d = pathQuizItemByBankId(id)?.domainId;
    if (!d) continue;
    counts[d] = (counts[d] || 0) + 1;
  }
  return counts;
}

describe("RAS store/FAQ tokens + foundation path refresh", () => {
  it("store+FAQ name return-stack/RAS; foundation items grade; domains balanced", () => {
    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/independent|not MIT/i);

    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item?.prompt, id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const counts = domainCounts();
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(36);
    expect(counts.fsm).toBeGreaterThanOrEqual(33);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(33);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(33);
    expect(counts.computer_org).toBeGreaterThanOrEqual(52);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(45);
    expect(counts.interconnect).toBeGreaterThanOrEqual(38);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(34);
    expect(counts.cmos).toBeGreaterThanOrEqual(38);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(60);

    const sample = pathQuizItemByBankId("path.setup_hold_race");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "short path helps setup but can violate hold; delay pads fix hold without breaking setup carelessly",
      ).ok,
    ).toBe(true);
  });
});
