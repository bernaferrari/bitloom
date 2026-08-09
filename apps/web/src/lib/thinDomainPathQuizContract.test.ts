import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const IDS = [
  "path.three_c_miss",
  "path.lru_replace",
  "path.ready_valid_bp",
  "path.credit_flow",
  "path.bus_fight_x",
  "path.ratioed_logic",
  "path.tgate_pass",
  "path.static_discipline",
  "path.four_state_xz",
  "path.onehot_illegal",
  "path.async_gray",
  "path.fence_order",
  "path.latch_infer",
] as const;

describe("thin-domain path quiz fill + progress/hierarchy/store graft", () => {
  it("3C/LRU/interconnect/CMOS/abstraction/FSM/fence/latch items grade; FAQs+store name transfer", () => {
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 40, src.indexOf(id) + 420), id).toMatch(/Living Device/);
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
    expect(counts.interconnect ?? 0, "interconnect").toBeGreaterThanOrEqual(5);
    expect(counts.cmos ?? 0, "cmos").toBeGreaterThanOrEqual(5);
    expect(counts.digital_abstraction ?? 0, "digital_abstraction").toBeGreaterThanOrEqual(5);
    expect(counts.fsm ?? 0, "fsm").toBeGreaterThanOrEqual(6);
    expect(counts.memory_systems ?? 0, "memory_systems").toBeGreaterThanOrEqual(11);
    expect(counts.combinational_hdl ?? 0, "combinational_hdl").toBeGreaterThanOrEqual(6);

    const wide = [...generatePathQuiz(29, 70), ...generatePathQuiz(91, 70)];
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(blob).toMatch(/compulsory|capacity|conflict|LRU|ready\/valid|credit|ratioed|transmission|static discipline|four-state|one-hot|Gray|fence|latch/i);

    const sample =
      pathQuizItemByBankId("path.three_c_miss") ||
      wide.find((i) => i.bankId === "path.three_c_miss") ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.three_c_miss");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "compulsory capacity conflict misses; set associativity reduces conflict",
      ).ok,
    ).toBe(true);

    for (const id of ["progress", "hierarchy"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Law:/);
      expect(en, id).toMatch(/3C|ready\/valid|static discipline|fence/i);
      expect(pt, id).toMatch(/3C|ready\/valid|disciplina|fence/i);
    }

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    const storePt = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.pt-BR.md"), "utf8");
    expect(store.length).toBeGreaterThan(500);
    expect(store).toMatch(/Signal Foundry|Living Device/i);
    expect(storePt.length).toBeGreaterThan(500);
    expect(storePt).toMatch(/Signal Foundry|Dispositivo Vivo/i);
  });
});
