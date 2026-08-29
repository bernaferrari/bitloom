import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("empty endgame review-killer copy calm in pt-BR", () => {
  it("avoids Fim de jogo / mata|afunda avaliações calques and keeps Support pointers", () => {
    for (const k of [
      "toast.spineComplete",
      "studio.freePlayHint",
      "toast.stageClearedSpine",
    ] as const) {
      const pt = t(k, "pt-BR");
      expect(pt, k).not.toMatch(/Fim de jogo vazio/i);
      expect(pt, k).not.toMatch(/mata avalia/i);
      expect(pt, k).not.toMatch(/afunda avalia/i);
      expect(pt, k).not.toMatch(/pós-eixo/i);
      expect(pt, k).toMatch(/Suporte|eletivas|eixo/i);
    }
    expect(t("toast.spineComplete", "pt-BR")).toMatch(
      /Continue com labs|eletivas|montagem livre|construção livre/i,
    );
    expect(t("toast.spineComplete", "pt-BR")).not.toMatch(/esfriar o ritmo/i);
    expect(t("studio.freePlayHint", "pt-BR")).toMatch(/ritmo|Arq|eletivas/i);
    expect(t("home.steamPending", "pt-BR")).toMatch(/AppID|locais|Suporte/i);
    expect(t("home.steamPending", "pt-BR")).not.toMatch(/build web\/desktop/i);
    expect(t("toast.spineComplete", "en")).toMatch(/endgame|review|elective/i);
  });
});
