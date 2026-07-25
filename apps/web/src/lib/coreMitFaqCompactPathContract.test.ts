import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.cla_generate_propagate",
  "path.twos_complement",
  "path.virtual_memory_pt",
  "path.ecc_secded",
  "path.sign_extend_imm",
  "path.mmio_byte_enable",
  "path.priority_encoder",
  "path.barrel_shifter",
  "path.ieee754_round",
  "path.debounce_switch",
  "path.ring_johnson",
  "path.parity_hamming",
] as const;

const FAQ_ALL = [
  "factory",
  "hierarchy",
  "softlock",
  "testStructure",
  "progress",
  "crash",
  "exam",
  "deck",
  "achievements",
  "language",
  "ai",
  "logisim",
  "mit",
  "pathChoice",
  "emptyEndgame",
] as const;

describe("core MIT path depth + compact stranger FAQs", () => {
  it("foundation ISA/arith/VM/ECC items grade; FAQs stay compact with Gate-2 catalog", () => {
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
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(14);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(15);
    expect(counts.computer_org).toBeGreaterThanOrEqual(26);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(34);
    expect(counts.interconnect).toBeGreaterThanOrEqual(12);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(12);
    expect(counts.fsm).toBeGreaterThanOrEqual(12);

    const DEPTH_FAQ = new Set(["mit", "pathChoice", "exam", "emptyEndgame", "factory"]);
    for (const id of FAQ_ALL) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en.length, id).toBeLessThan(14000);
      expect(pt.length, id).toBeLessThan(15000);
      expect(en, id).toMatch(/^Law:/);
      expect(pt, id).toMatch(/^Lei:/);
      expect(en, id).toMatch(/Living Device/);
      expect(en, id).toMatch(/Transfer complete|Gate-2/);
      const graftRepeats = (en.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length;
      expect(graftRepeats, id).toBe(0);
      const catalogs = (en.match(/Gate-2 transfer catalog/gi) || []).length;
      expect(catalogs, id).toBe(1);
      if (DEPTH_FAQ.has(id)) {
        if (DEPTH_FAQ.has(id)) {
        expect(en, id).toMatch(/load-to-use|MOESI|capacity|tournament|prime implicant|power gating|AMAT/i);
      } else {
        expect(en, id).toMatch(/Gate-2 transfer catalog lives under MIT topics/i);
        expect(gate2TransferCatalog("en")).toMatch(/load-to-use|MOESI|capacity|tournament|prime implicant|power gating|AMAT/i);
      }
        expect(en, id).toMatch(/Gate-2 transfer catalog (?:on Living Device|lives under MIT topics)/i);
        expect(en.length, id).toBeGreaterThan(4000);
      } else {
        // stranger FAQs point at depth cards instead of inlining the wall
        expect(en, id).toMatch(/Gate-2 transfer catalog lives under MIT topics/i);
        expect(en.length, id).toBeLessThan(2200);
        expect(en, id).not.toMatch(/load-to-use\/bypass\/structural hazards/);
      }
    }

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/carry-lookahead|two's complement|virtual memory|ECC|sign-extend|MMIO/i);
    expect(store).toMatch(/denser living labs|specialty electives/i);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [8, 18, 28, 38, 48, 58, 78, 98, 118, 138, 158, 188, 218, 248, 288]) {
      sample = generatePathQuiz(seed, 200).find((i) => i.bankId === "path.twos_complement");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "two's complement negate then add; addition hardware also does subtraction",
      ).ok,
    ).toBe(true);
  });
});
