import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  gate2TransferCatalog,
  supportFaqItems,
  GATE2_TRANSFER_CATALOG_EN,
} from "./supportFaq";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const DEPTH = ["mit", "pathChoice", "exam", "emptyEndgame", "factory"] as const;
const SHORT = [
  "hierarchy",
  "softlock",
  "testStructure",
  "progress",
  "crash",
  "deck",
  "achievements",
  "language",
  "ai",
  "logisim",
] as const;

const IDS = [
  "path.wakeup_select_logic",
  "path.bypass_network_forward",
  "path.load_hit_store",
  "path.in_order_commit",
  "path.msi_protocol_states",
  "path.write_invalidate_vs_update",
  "path.stride_prefetcher",
  "path.inclusive_l3_filter",
  "path.lsq_age_order",
  "path.store_set_predictor",
  "path.espresso_minimize",
  "path.noise_margin_snm_vs_dynamic",
  "path.cycle_stealing_borrow",
  "path.snoop_filter_directory",
  "path.scoreboard_vs_tomasulo",
  "path.rob_vs_retirement",
] as const;

describe("FAQ catalog collapse + microarch path depth", () => {
  it("stranger FAQs stay short with pointer; depth cards keep full catalog; new path items grade", () => {
    for (const id of SHORT) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en.length, id).toBeLessThan(2200);
      expect(pt.length, id).toBeLessThan(2400);
      expect(en, id).toMatch(/^Law:/);
      expect(en, id).toMatch(/Gate-2 transfer catalog lives under MIT topics/i);
      expect(en, id).toMatch(/Transfer complete stays optional/);
      expect(en, id).not.toMatch(/load-to-use\/bypass\/structural hazards/);
      expect(pt, id).toMatch(/^Lei:/);
      expect(pt, id).toMatch(/catálogo de transferência Gate-2 fica em tópicos MIT/i);
      expect(pt, id).toMatch(/Transferência completa fica opcional/);
    }
    for (const id of DEPTH) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      expect(en.length, id).toBeGreaterThan(4000);
      expect(en, id).toMatch(/Gate-2 transfer catalog on Living Device \(not softlock\)/i);
      expect(en, id).toMatch(/load-to-use/);
      expect(en, id).toMatch(/wakeup\/select|scoreboard vs Tomasulo|in-order commit/i);
      expect((en.match(/Gate-2 transfer catalog/gi) || []).length, id).toBe(1);
    }
    expect(gate2TransferCatalog("en")).toBe(GATE2_TRANSFER_CATALOG_EN);
    expect(gate2TransferCatalog("en")).toMatch(/wakeup\/select/);
    expect(gate2TransferCatalog("pt-BR")).toMatch(/wakeup\/select|scoreboard vs Tomasulo/i);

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
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(76);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(62);
    expect(counts.computer_org).toBeGreaterThanOrEqual(72);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 12, 24, 36, 48, 72, 96, 120, 144, 180, 216, 252, 288, 324, 360]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.in_order_commit");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "ROB retirement is oldest-first in-order commit so precise exceptions hold even when execute is OOO",
      ).ok,
    ).toBe(true);
  });
});
