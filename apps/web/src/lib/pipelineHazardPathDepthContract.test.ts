import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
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
    for (const m of src.matchAll(/domainId:\s*"([^"]+)"/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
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
    expect(store).toMatch(/load-to-use|structural hazard|bypass|register renaming|store queue/i);
    expect(storePt).toMatch(/load-to-use|estrutural|bypass|register renaming|store queue/i);

    const stages = readFileSync(join(__dirname, "curriculumStages.ts"), "utf8");
    const pAt = stages.indexOf('id: "pipeline"');
    const pChunk = stages.slice(pAt, pAt + 2400);
    expect(pChunk).toMatch(/load-to-use|structural hazard|bypass|bubble/i);
    expect(pChunk).toMatch(/Living Device/);

    expect(
      livingLabsForWeakDomains(["digital_abstraction", "memory_systems", "interconnect"], 2).length,
    ).toBeGreaterThanOrEqual(4);

    const sample =
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.load_to_use");
          if (hit) return hit;
        }
        return undefined;
      })() ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.load_to_use");
          if (hit) return hit;
        }
        return undefined;
      })();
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
