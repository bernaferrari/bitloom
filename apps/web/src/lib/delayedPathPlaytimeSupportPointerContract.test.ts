import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("delayed/path/playtime tips point at Support FAQ", () => {
  it("keeps spacing honesty and path-choice rescue in EN + pt-BR", () => {
    for (const [key, enMeaning, ptMeaning] of [
      ["quiz.delayedSpacing", /12 hours|study break/i, /12 horas|intervalo/i],
      ["quiz.modeDelayedBlurb", /review|wait|repair/i, /revisão|espera|reparo/i],
      ["path.shapez", /machine story|path choice/i, /história de máquina|caminho/i],
      ["path.staticTip", /static capsule|closed-tool/i, /cápsula estática|ferramenta fechada/i],
      ["home.pathsUnlockBlurb", /Gate-1|Boolean spine/i, /Gate-1|eixo booleano/i],
      ["settings.playtimeHint", /Steam|AppID|playtime/i, /Steam|AppID|tempo/i],
      ["toast.stageGateBlurb", /BUILD.+RUN.+EXPLAIN/i, /MONTAR.+RODAR.+EXPLICAR/i],
      ["home.backupRestored", /Backup restored|reload/i, /Backup restaurado|recarregue/i],
    ] as const) {
      expect(t(key, "en"), key).toMatch(enMeaning);
      expect(t(key, "pt-BR"), key).toMatch(ptMeaning);
    }
    expect(t("quiz.delayedSpacing", "en")).toMatch(/12 hours|Gate-1/i);
  });
});
