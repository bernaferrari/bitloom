import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { pathQuizBankIds, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

const IDS = [
  "path.master_slave_ff",
  "path.sr_latch_race",
  "path.d_latch_enable",
  "path.icg_glitch_clock",
  "path.clock_tree_skew",
  "path.pll_lock",
  "path.store_to_load_forward",
  "path.issue_queue_wakeup",
  "path.axi_ready_valid",
  "path.serdes_8b10b",
  "path.directory_mesi",
  "path.onehot_vs_binary_area",
] as const;

describe("CMOS latch/clock + micro path depth", () => {
  it("items grade; CMOS domain floor rises; denser CMOS labs; catalog names latches/ICG/PLL", () => {
    const DEPTH_FAQ = new Set(["mit", "pathChoice", "exam", "emptyEndgame", "factory"] as const);
    const counts: Record<string, number> = {};
    for (const bankId of pathQuizBankIds()) {
      const d = pathQuizItemByBankId(bankId)?.domainId;
      if (!d) continue;
      counts[d] = (counts[d] || 0) + 1;
    }
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item?.prompt, id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    expect(counts.cmos).toBeGreaterThanOrEqual(16);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(22);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(38);
    expect(counts.computer_org).toBeGreaterThanOrEqual(31);
    expect(counts.interconnect).toBeGreaterThanOrEqual(16);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(35);
    expect(counts.fsm).toBeGreaterThanOrEqual(14);

    expect(livingLabsForWeakDomains(["cmos"], 6).length).toBeGreaterThanOrEqual(3);

    for (const id of ["mit", "softlock", "factory"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      if (DEPTH_FAQ.has(id as any)) {
        expect(en, id).toMatch(
          /Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i,
        );
        expect(gate2TransferCatalog("en"), id).toMatch(
          /master-slave|ICG|PLL|SerDes|directory MESI|store-to-load|issue-queue/i,
        );
      } else {
        expect(en, id).toMatch(
          /Gate-2 transfer catalog|catálogo de transferência Gate-2|lives under MIT topics|fica em tópicos MIT/i,
        );
        expect(gate2TransferCatalog("en")).toMatch(
          /master-slave|ICG|PLL|SerDes|directory MESI|store-to-load|issue-queue/i,
        );
      }
      expect((en.match(/Gate-2 transfer catalog/gi) || []).length, id).toBe(1);
      expect(en.length, id).toBeLessThan(14000);
    }

    const sample = pathQuizItemByBankId("path.master_slave_ff");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "master-slave uses two level-sensitive latches to make an edge-triggered flip-flop",
      ).ok,
    ).toBe(true);
  });
});
