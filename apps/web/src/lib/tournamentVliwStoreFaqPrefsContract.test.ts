import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

const IDS = [
  "path.tournament_predict",
  "path.uop_cache",
  "path.prefetch_stream",
  "path.victim_cache",
  "path.vliw_bundle",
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

describe("tournament/VLIW/prefetch/victim coverage + living-lab pref density", () => {
  it("advanced path items grade; FAQs/store name them; weak-domain prefs stay dense", () => {
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    const DEPTH_FAQ = new Set(["mit", "pathChoice", "exam", "emptyEndgame", "factory"]);
    for (const id of FAQ_ALL) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      if (DEPTH_FAQ.has(id)) {
        if (DEPTH_FAQ.has(id as any)) {
        expect(en, id).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(/tournament|VLIW|prefetch|victim cache/i);
      } else {
        expect(en, id).toMatch(/Gate-2 transfer catalog|catálogo de transferência Gate-2|lives under MIT topics|fica em tópicos MIT/i);
        expect(gate2TransferCatalog("en")).toMatch(/tournament|VLIW|prefetch|victim cache/i);
      }
      } else {
        expect(en, id).toMatch(/Gate-2 transfer catalog lives on the MIT topics|Gate-2 transfer catalog lives under/i);
        expect(gate2TransferCatalog("en")).toMatch(/tournament|VLIW|prefetch|victim cache/i);
      }
      if (DEPTH_FAQ.has(id as any)) {
        expect(pt, id).toMatch(/catálogo de transferência Gate-2|Dispositivo Vivo/i);
      expect(gate2TransferCatalog("pt-BR"), id).toMatch(/tournament|VLIW|prefetch|victim cache/i);
      } else {
        expect(pt, id).toMatch(/Gate-2 transfer catalog|catálogo de transferência Gate-2|lives under MIT topics|fica em tópicos MIT/i);
        expect(gate2TransferCatalog("pt-BR")).toMatch(/tournament|VLIW|prefetch|victim cache/i);
      }
      expect(en, id).toMatch(/Living Device|Gate-2|Transfer complete/i);
    }

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    const storePt = readFileSync(
      join(__dirname, "../../../desktop/steam/STORE_PAGE.pt-BR.md"),
      "utf8",
    );
    expect(store).toMatch(/tournament|VLIW|prefetch|victim/i);
    expect(storePt).toMatch(/tournament|VLIW|prefetch|victim/i);

    const prefs = readFileSync(join(__dirname, "domainLivingLabs.ts"), "utf8");
    const prefBlock = prefs.slice(
      prefs.indexOf("const DOMAIN_LAB_PREFERENCE"),
      prefs.indexOf("const DOMAIN_SPECIALTY_ELECTIVES"),
    );
    for (const key of [
      "computer_org",
      "interconnect",
      "digital_abstraction",
      "cmos",
      "memory_systems",
      "sequential_timing",
      "combinational_hdl",
    ] as const) {
      const start = prefBlock.indexOf(`${key}:`);
      expect(start, key).toBeGreaterThanOrEqual(0);
      const lb = prefBlock.indexOf("[", start);
      const rb = prefBlock.indexOf("]", lb);
      const slice = prefBlock.slice(lb, rb + 1);
      const labs = slice.match(/sf\.[a-z0-9-]+/g) || [];
      expect(labs.length, key).toBeGreaterThanOrEqual(7);
    }
    expect(livingLabsForWeakDomains(["computer_org", "cmos"], 2).length).toBeGreaterThanOrEqual(3);

    const sample =
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.tournament_predict");
          if (hit) return hit;
        }
        return undefined;
      })() ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.tournament_predict");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "tournament chooser picks between local and global branch history predictors",
      ).ok,
    ).toBe(true);
  });
});
