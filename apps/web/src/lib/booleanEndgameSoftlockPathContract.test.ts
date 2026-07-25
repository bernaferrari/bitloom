import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

const IDS = [
  "path.reed_muller",
  "path.bdd_ordering",
  "path.unate_covering",
  "path.consensus_theorem",
  "path.unit_interval_ber",
  "path.vmin_shmoo",
  "path.transition_path_delay_fault",
  "path.mesif_token",
  "path.nvlink_scaleup",
  "path.plesiochronous_link",
  "path.fext_next",
  "path.cfet_self_heat",
] as const;

describe("boolean depth + empty-endgame softlock handoff", () => {
  it("boolean/systems items grade; free-play copy names Support FAQ; boolean prefs dense", () => {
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
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(29);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(27);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(28);
    expect(counts.computer_org).toBeGreaterThanOrEqual(45);
    expect(counts.interconnect).toBeGreaterThanOrEqual(31);
    expect(counts.cmos).toBeGreaterThanOrEqual(32);

    expect(t("studio.freePlayHint", "en")).toMatch(/^Law:/);
    expect(t("studio.freePlayHint", "en")).toMatch(/Support FAQ|softlock/i);
    expect(t("studio.freePlayHint", "pt-BR")).toMatch(/^Lei:/);
    expect(t("studio.freePlayHint", "pt-BR")).toMatch(/FAQ de Suporte|trava|softlock/i);
    expect(t("toast.spineComplete", "en")).toMatch(/Support FAQ|softlock/i);
    expect(t("toast.stageClearedSpine", "en")).toMatch(/Support FAQ|softlock|Living Device/i);
    expect(t("home.blank", "en")).toMatch(/Support FAQ|softlock/i);

    const dl = readFileSync(join(__dirname, "domainLivingLabs.ts"), "utf8");
    const prefAt = dl.indexOf("const DOMAIN_LAB_PREFERENCE");
    const elecAt = dl.indexOf("const DOMAIN_SPECIALTY_ELECTIVES");
    const prefBlock = dl.slice(prefAt, elecAt);
    const bs = prefBlock.indexOf("boolean_algebra:");
    const lb = prefBlock.indexOf("[", bs);
    const rb = prefBlock.indexOf("]", lb);
    const labs = prefBlock.slice(lb, rb + 1).match(/sf\.[a-z0-9-]+/g) || [];
    expect(labs.length).toBeGreaterThanOrEqual(14);
    expect(livingLabsForWeakDomains(["boolean_algebra"], 3).length).toBeGreaterThanOrEqual(3);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/Reed–Muller|BDD|unate|consensus|unit-interval|Vmin|shmoo|MESIF|NVLink|plesiochronous|FEXT|CFET/i);
    expect(store).toMatch(/empty-endgame|free-build|spine-complete|Support FAQ/i);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 3, 13, 23, 33, 43, 63, 83, 103, 123, 143, 173, 203, 233, 263]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.consensus_theorem");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "consensus theorem xy + x'z implies yz and helps remove static-1 hazards in a cover",
      ).ok,
    ).toBe(true);
  });
});
