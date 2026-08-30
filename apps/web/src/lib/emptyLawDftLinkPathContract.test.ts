import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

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

const EMPTY_SUPPORT = ["empty.designSupport", "empty.codeSupport"] as const;

describe("empty Support Law-prefix + DFT/link path depth", () => {
  it("empty.*Support is Law-led; new DFT/link items grade; store names them", () => {
    for (const k of EMPTY_SUPPORT) {
      expect(t(k, "en"), k).toMatch(/^Law:/);
      expect(t(k, "en"), k).toMatch(/Support FAQ|Living Device/);
      expect(t(k, "pt-BR"), k).toMatch(/^Lei:/);
      expect(t(k, "pt-BR"), k).toMatch(/FAQ de Suporte|Dispositivo Vivo/);
    }
    expect(t("empty.boardSupport", "en")).toBe("Open empty-board help");
    expect(t("empty.boardSupport", "pt-BR")).toMatch(/Abrir ajuda|placa vazia/i);

    for (const id of IDS) {
      expect(pathQuizItemByBankId(id), id).toBeTruthy();
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);
    expect(mit).toMatch(/Gate-2 transfer catalog lives|Depth themes/i);
    expect((mit.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length).toBe(0);

    const sample = pathQuizItemByBankId("path.espresso_minimize");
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
