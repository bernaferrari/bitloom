import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("clear review + path static tip Mission/optional demand", () => {
  it("clear.reviewBoard points Mission not bare Quest EN", () => {
    expect(t("clear.reviewBoard", "en")).toMatch(/Living Device|Mission/i);
    expect(t("clear.reviewBoard", "en")).not.toMatch(/open Quest/i);
    expect(t("clear.reviewBoard", "pt-BR")).toMatch(/Dispositivo Vivo|Missão/i);
  });

  it("path.staticTip demand is optional invitation", () => {
    expect(t("path.staticTip", "en")).toMatch(/Living Device|optional|Support FAQ/i);
    expect(t("path.staticTip", "en").toLowerCase()).not.toMatch(
      /then raise living device demand(?! when)/,
    );
    expect(t("path.staticTip", "en")).toMatch(
      /optional Living Device demand|when you want pressure/i,
    );
    expect(t("path.staticTip", "pt-BR")).toMatch(/Dispositivo Vivo|opcional|Suporte/i);
    expect(t("path.staticTip", "pt-BR").toLowerCase()).not.toMatch(
      /depois suba a demanda do dispositivo vivo\./,
    );
  });
});
