import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const IDS = [
  "path.ijtag_p1687",
  "path.lvf_socv",
  "path.qfactor_bathtub",
  "path.sparam_il_rl",
  "path.loopback_prbs",
  "path.bspdn_backside",
  "path.xfill_atpg",
  "path.hbm3_stack",
  "path.cxl_mem_cache",
  "path.fsm_assertion_cover",
  "path.espresso_minimize",
  "path.baud_ui_channel",
] as const;

const EMPTY_SUPPORT = ["empty.designSupport", "empty.codeSupport", "empty.boardSupport"] as const;

describe("empty Support Law-prefix + DFT/link path depth", () => {
  it("empty.*Support is Law-led; new DFT/link items grade; store names them", () => {
    for (const k of EMPTY_SUPPORT) {
      expect(t(k, "en"), k).toMatch(/^Law:/);
      expect(t(k, "en"), k).toMatch(/Support FAQ|Living Device/);
      expect(t(k, "pt-BR"), k).toMatch(/^Lei:/);
      expect(t(k, "pt-BR"), k).toMatch(/FAQ de Suporte|Dispositivo Vivo/);
    }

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
    expect(counts.computer_org).toBeGreaterThanOrEqual(47);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(33);
    expect(counts.interconnect).toBeGreaterThanOrEqual(34);
    expect(counts.cmos).toBeGreaterThanOrEqual(33);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(29);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(44);
    expect(counts.fsm).toBeGreaterThanOrEqual(27);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(30);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(28);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/IJTAG|P1687|LVF|SOCV|Q-factor|bathtub|S-parameter|loopback|BSPDN|X-fill|HBM3|CXL\.mem|Espresso|baud/i);

    const faq = readFileSync(join(__dirname, "supportFaq.ts"), "utf8");
    const mitA = faq.match(/id:\s*"mit",\s*q:\s*"[^"]+",\s*a:\s*"([^"]*)"/)?.[1] || "";
    expect((mitA.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);
    expect(mitA).toMatch(/Gate-2 transfer catalog lives|Depth themes/i);
    expect((mitA.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length).toBe(0);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 2, 12, 22, 32, 42, 62, 82, 102, 122, 142, 172, 202, 232, 262]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.espresso_minimize");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "Espresso minimize uses unate recursive expand and irredundant shrink; don't-care primes enlarge the cover safely",
      ).ok,
    ).toBe(true);
  });
});
