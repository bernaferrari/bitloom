import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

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

describe("RAS store/FAQ tokens + foundation path refresh", () => {
  it("store+FAQ name return-stack/RAS; foundation items grade; domains balanced", () => {
    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    const storePt = readFileSync(
      join(__dirname, "../../../desktop/steam/STORE_PAGE.pt-BR.md"),
      "utf8",
    );
    expect(store).toMatch(/return-stack|RAS|indirect-target|checkpoint rename|flag merge|N-only pass|litho|BPU update|triple-well/i);
    expect(storePt).toMatch(/return-stack|RAS|BTB|checkpoint rename|triple-well|litho|BPU|N-only/i);

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes|Living Device/i);
    expect(gate2TransferCatalog("en")).toMatch(/return-stack|RAS|indirect-target|checkpoint rename|flag merge|N-only pass|litho|BPU update|triple-well/i);
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);
    expect((mit.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length).toBe(0);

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

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 4, 14, 24, 34, 44, 64, 84, 104, 124, 144, 174, 204, 234, 264]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.setup_hold_race");
      if (sample) break;
    }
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
