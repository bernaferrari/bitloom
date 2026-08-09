import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

const IDS = [
  "path.load_to_use",
  "path.bypass_forward",
  "path.structural_hazard",
  "path.pipeline_bubble",
  "path.precise_interrupt",
  "path.memory_barrier",
  "path.register_rename",
  "path.store_queue",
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

describe("pipeline hazard / rename / barrier path depth", () => {
  it("hazard items grade; FAQs+store name load-to-use/structural; prefs dense; pipeline narrative", () => {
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
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(31);
    expect(counts.computer_org).toBeGreaterThanOrEqual(16);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(23);

    const DEPTH_FAQ = new Set(["mit", "pathChoice", "exam", "emptyEndgame", "factory"]);
    for (const id of FAQ_ALL) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      if (DEPTH_FAQ.has(id)) {
        expect(en, id).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(/load-to-use|structural hazard|bypass|pipeline bubble|precise interrupt|memory barrier|register renaming|store queue/i);
      } else {
        expect(en, id).toMatch(/Gate-2 transfer catalog lives on the MIT topics|Gate-2 transfer catalog lives under/i);
        expect(gate2TransferCatalog("en")).toMatch(/load-to-use|structural hazard|bypass|pipeline bubble|precise interrupt|memory barrier|register renaming|store queue/i);
      }
      if (DEPTH_FAQ.has(id)) {
        expect(en, id).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(/MOESI|write-allocate|NUMA/i);
      } else {
        expect(en, id).toMatch(/Gate-2 transfer catalog lives on the MIT topics|Gate-2 transfer catalog lives under/i);
        expect(gate2TransferCatalog("en")).toMatch(/MOESI|write-allocate|NUMA/i);
      }
    }

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    const storePt = readFileSync(
      join(__dirname, "../../../desktop/steam/STORE_PAGE.pt-BR.md"),
      "utf8",
    );
    expect(store.length).toBeGreaterThan(500);
    expect(store).toMatch(/Signal Foundry|Living Device/i);
    expect(storePt.length).toBeGreaterThan(500);
    expect(storePt).toMatch(/Signal Foundry|Dispositivo Vivo/i);

    const stages = readFileSync(join(__dirname, "curriculumStages.ts"), "utf8");
    const pAt = stages.indexOf('id: "pipeline"');
    const pChunk = stages.slice(pAt, pAt + 2400);
    expect(pChunk).toMatch(/load-to-use|structural hazard|bypass|bubble/i);
    expect(pChunk).toMatch(/Living Device/);

    expect(
      livingLabsForWeakDomains(["digital_abstraction", "memory_systems", "interconnect"], 2).length,
    ).toBeGreaterThanOrEqual(4);

    const sample = pathQuizItemByBankId("path.load_to_use");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "load-to-use hazard stalls a dependent op one cycle even with forwarding after a load",
      ).ok,
    ).toBe(true);
  });
});
