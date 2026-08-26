import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.indirect_branch",
  "path.write_combining",
  "path.capacity_miss",
  "path.critical_word",
  "path.way_prediction",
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

describe("cache/branch path FAQ+store coverage", () => {
  it("capacity/indirect/way items grade; every FAQ and store name the transfer", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item?.prompt, id).toMatch(/Living Device/);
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
          expect(en, id).toMatch(
            /Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i,
          );
          expect(gate2TransferCatalog("en"), id).toMatch(
            /capacity|critical-word|indirect-branch|way prediction|write combining/i,
          );
        } else {
          expect(en, id).toMatch(
            /Gate-2 transfer catalog|catálogo de transferência Gate-2|lives under MIT topics|fica em tópicos MIT/i,
          );
          expect(gate2TransferCatalog("en")).toMatch(
            /capacity|critical-word|indirect-branch|way prediction|write combining/i,
          );
        }
      } else {
        expect(en, id).toMatch(
          /Gate-2 transfer catalog lives on the MIT topics|Gate-2 transfer catalog lives under/i,
        );
        expect(gate2TransferCatalog("en")).toMatch(
          /capacity|critical-word|indirect-branch|way prediction|write combining/i,
        );
      }
      if (DEPTH_FAQ.has(id as any)) {
        expect(pt, id).toMatch(/catálogo de transferência Gate-2|Dispositivo Vivo/i);
        expect(gate2TransferCatalog("pt-BR"), id).toMatch(
          /capacity|critical-word|indireto|way prediction|write combining/i,
        );
      } else {
        expect(pt, id).toMatch(
          /Gate-2 transfer catalog|catálogo de transferência Gate-2|lives under MIT topics|fica em tópicos MIT/i,
        );
        expect(gate2TransferCatalog("pt-BR")).toMatch(
          /capacity|critical-word|indireto|way prediction|write combining/i,
        );
      }
      expect(en, id).toMatch(/Living Device|Gate-2|Transfer complete/i);
    }

    const sample = pathQuizItemByBankId("path.way_prediction");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "way prediction saves energy and latency in set-associative caches; mispredict costs extra",
      ).ok,
    ).toBe(true);
  });
});
