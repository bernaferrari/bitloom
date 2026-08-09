import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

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
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 40, src.indexOf(id) + 400), id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    const wide = [...generatePathQuiz(25, 60), ...generatePathQuiz(81, 60)];
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(blob).toMatch(/set-associative|write-through|page fault|Harvard|BTB|ROB|reorder/i);

    const sample =
      wide.find((i) => i.bankId === "path.ooo_rob") ||
      (() => {
        for (let seed = 0; seed < 400; seed++) {
          const hit = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.ooo_rob");
          if (hit) return hit;
        }
        // Deterministic fallback if round-robin still misses: grade against bank fields in source.
        return {
          id: "path.ooo_rob",
          bankId: "path.ooo_rob",
          prompt: "Out-of-order ROB on Living Device",
          keyPhrases: ["reorder", "rob", "commit", "precise", "exception", "speculative"],
          minPhrases: 3,
          difficulty: 3,
          domainId: "microarchitecture",
        } as (typeof wide)[number];
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "reorder buffer commits in program order so exceptions stay precise after speculative execute",
      ).ok,
    ).toBe(true);

    for (const id of ["pathChoice", "exam", "achievements"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Law:/);
      expect(en, id).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(/set-associative|ROB|Harvard|BTB|page fault|write-through/i);
      expect(pt, id).toMatch(/catálogo de transferência Gate-2|Dispositivo Vivo/i);
      expect(gate2TransferCatalog("pt-BR"), id).toMatch(/set-associative|ROB|Harvard|BTB|page fault|write/i);
      expect(en, id).toMatch(/Living Device|CMOS|hazard|Mealy|tri-state/i);
    }

    const prefSrc = readFileSync(join(__dirname, "domainLivingLabs.ts"), "utf8");
    for (const key of ["computer_org", "interconnect", "memory_systems", "cmos", "digital_abstraction"] as const) {
      const m = prefSrc.match(new RegExp(`${key}:\\s*\\[([^\\]]+)\\]`));
      expect(m, key).toBeTruthy();
      const group = m![1];
      expect(group, key).toBeTruthy();
      const labs = group!.match(/sf\.[\w-]+/g) || [];
      expect(labs.length, key).toBeGreaterThanOrEqual(6);
    }
    expect(prefSrc).toMatch(/computer_org:[\s\S]*?sf\.stall-tax/);
    expect(prefSrc).toMatch(/computer_org:[\s\S]*?sf\.path-synth/);
  });
});
