import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("coach dock chrome i18n", () => {
  it("pt-BR dock chrome is not English lecture", () => {
    expect(t("coach.dockTitle", "pt-BR")).toMatch(/Coach/i);
    expect(t("coach.dockHint", "pt-BR")).toMatch(/Faces ao vivo|não é aula/i);
    expect(t("coach.applyLabSeed", "pt-BR")).toMatch(/seed|Dispositivo Vivo|circuito/i);
    expect(t("coach.toggleA", "pt-BR")).toMatch(/Alternar/i);
    expect(t("coach.transferIff", "pt-BR")).toMatch(/VALID|READY|transfere/i);
  });

  it("tab chips localize via tabLabel ids", () => {
    expect(t("coach.tab.kmap", "pt-BR")).toMatch(/Mapa-K|K-map/i);
    expect(t("coach.tab.delay", "pt-BR")).toMatch(/Atraso|Delay/i);
    expect(t("coach.tab.add", "pt-BR")).toMatch(/Soma|Add/i);
  });
});
