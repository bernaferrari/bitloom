import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

const IDS = [
  "path.moesi_owned",
  "path.write_allocate",
  "path.inclusive_exclusive",
  "path.load_buffer",
  "path.issue_width",
  "path.numa_locality",
] as const;

describe("MOESI/write-allocate/inclusive hierarchy path depth", () => {
  it("new items grade; key FAQs/store name MOESI/write-allocate; prefs dense", () => {
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 40, src.indexOf(id) + 400), id).toMatch(/Living Device/);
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
    expect(counts.memory_systems ?? 0).toBeGreaterThanOrEqual(22);
    expect(counts.microarchitecture ?? 0).toBeGreaterThanOrEqual(26);
    expect(counts.computer_org ?? 0).toBeGreaterThanOrEqual(14);

    for (const id of ["mit", "pathChoice", "emptyEndgame", "factory"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(/MOESI|write-allocate|inclusive|issue width|NUMA/i);
    }

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store.length).toBeGreaterThan(500);
    expect(store).toMatch(/Signal Foundry|Living Device/i);

    expect(livingLabsForWeakDomains(["cmos", "memory_systems", "interconnect"], 2).length).toBeGreaterThanOrEqual(4);

    const sample = pathQuizItemByBankId("path.moesi_owned");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "MOESI Owned shares a dirty line without immediate writeback unlike plain MESI",
      ).ok,
    ).toBe(true);
  });
});
