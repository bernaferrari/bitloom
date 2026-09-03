import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("free play keeps workload physics honest", () => {
  it("foregrounds the first action while status and system surfaces retain the device model", () => {
    expect(t("freePlay.tipBlurb", "en")).toMatch(/Living Device/i);
    expect(t("freePlay.tipBlurb", "en")).toMatch(/physics|truth|budget|hierarchy/i);
    expect(t("freePlay.tipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.freePlay", "en")).toMatch(/Living Device/i);
    expect(t("rail.freePlayTip", "en")).toMatch(/connect A to Y|predict|test/i);
    expect(t("rail.freePlayTip", "pt-BR")).toMatch(/ligue A a Y|preveja|teste/i);
    expect(t("share.sandboxMode", "en")).toMatch(/Living Device/i);
    expect(t("banner.offlineAria", "en")).toMatch(/Living Device|Offline/i);
    expect(t("banner.offlineTip", "en")).toMatch(/Living Device/i);
  });
});
