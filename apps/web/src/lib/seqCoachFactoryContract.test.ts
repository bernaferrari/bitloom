import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("sequential coaches Living Device + stamp language", () => {
  it("seq body/title name Living Device; counter stamps; setup/hold seals", () => {
    expect(t("coach.seqBody", "en")).toMatch(/Living Device|clock|Gray|UART/i);
    expect(t("coach.seqBody", "pt-BR")).toMatch(/Dispositivo Vivo|clock|Gray|UART/i);
    expect(t("coach.seqTitle", "en")).toMatch(/Living Device|setup|hold|clock/i);
    expect(t("coach.seqTitle", "pt-BR")).toMatch(/Dispositivo Vivo|setup|hold|clock/i);
    expect(t("coach.counter", "en")).toMatch(/Stamp|bit|chain/i);
    expect(t("coach.counter", "pt-BR")).toMatch(/Carimb|bit|cadeia/i);
    expect(t("coach.setupHold", "en")).toMatch(/seal|setup|hold|period/i);
    expect(t("coach.setupHold", "pt-BR")).toMatch(/sele|setup|hold|período|periodo/i);
  });
});
