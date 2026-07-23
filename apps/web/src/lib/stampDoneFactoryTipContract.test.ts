import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stamp done + coach dock factory orientation", () => {
  it("stamp success points at Living Device demand; coach dock names live faces", () => {
    expect(t("status.stampDone", "en")).toMatch(/Living Device|demand|Stamped/i);
    expect(t("status.stampDone", "pt-BR")).toMatch(/Dispositivo Vivo|demanda|Carimb/i);
    expect(t("status.stampPartial", "en")).toMatch(/Living Device|Stamped/i);
    expect(t("coach.dockHint", "en")).toMatch(/Living Device|Live faces/i);
    expect(t("coach.dockHint", "pt-BR")).toMatch(/Dispositivo Vivo|Faces/i);
    expect(t("living.emptySocket", "en")).toMatch(/empty|demand|stamp/i);
    expect(t("living.coverage", "en")).toMatch(/fabric|demand|emitters/i);
  });
});
