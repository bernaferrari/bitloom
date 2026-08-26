import { describe, expect, it } from "vitest";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

const IDS = [
  "path.set_assoc_am",
  "path.write_policy",
  "path.page_fault",
  "path.harvard_vs_vn",
  "path.btb_ras",
  "path.ooo_rob",
] as const;

describe("memory/ISA path quiz + pathChoice/exam advanced graft + prefs", () => {
  it("set-assoc/write/page/Harvard/BTB/ROB items grade; FAQs name transfer; prefs stay dense", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item!.prompt, id).toMatch(/Living Device/i);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    const wide = [...generatePathQuiz(25, 60), ...generatePathQuiz(81, 60)];
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(blob).toMatch(/set-associative|write-through|page fault|Harvard|BTB|ROB|reorder/i);

    const sample = pathQuizItemByBankId("path.ooo_rob")!;
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample,
        "reorder buffer commits in program order so exceptions stay precise after speculative execute",
      ).ok,
    ).toBe(true);

    for (const id of ["pathChoice", "exam", "achievements"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Law:/);
      expect(en, id).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(
        /set-associative|ROB|Harvard|BTB|page fault|write-through/i,
      );
      expect(pt, id).toMatch(/catálogo de transferência Gate-2|Dispositivo Vivo/i);
      expect(gate2TransferCatalog("pt-BR"), id).toMatch(
        /set-associative|ROB|Harvard|BTB|page fault|write/i,
      );
      expect(en, id).toMatch(/Living Device|CMOS|hazard|Mealy|tri-state/i);
    }

    for (const key of [
      "computer_org",
      "interconnect",
      "memory_systems",
      "cmos",
      "digital_abstraction",
    ] as const) {
      expect(livingLabsForWeakDomains([key], 6).length, key).toBeGreaterThanOrEqual(4);
    }
    const org = livingLabsForWeakDomains(["computer_org"], 6).map((l) => l.missionId);
    expect(org.some((id) => /stall-tax|path-synth|datapath|branch/.test(id))).toBe(true);
  });
});
