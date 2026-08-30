import { describe, expect, it } from "vitest";
import { t, uiText } from "./i18n";
import { steamHomeCta } from "./steamStore";

describe("home Steam CTA i18n + AppID 0 honesty", () => {
  it("pending CTA is localized and does not deep-link AppID 0", () => {
    const pending = steamHomeCta(0, "en");
    expect(pending.ready).toBe(false);
    expect(pending.href).toBeNull();
    expect(pending.label).toBe(uiText("home.steamSoon", "en"));
    expect(pending.blurb).toMatch(/AppID|Depot|live/i);

    const pt = steamHomeCta(0, "pt-BR");
    expect(pt.ready).toBe(false);
    expect(pt.href).toBeNull();
    expect(pt.label).toMatch(/Steam|em breve/i);
    expect(pt.blurb.toLowerCase()).toMatch(/appid|depósito|local/);
    expect(pt.blurb).not.toMatch(/\bboard\b|\bspine\b/i);
    expect(t("home.steamLiveBlurb", "pt-BR")).toMatch(/mesmo eixo|mesma espinha/i);
    expect(t("home.steamLiveBlurb", "pt-BR")).not.toMatch(/o mesma/);
  });
});
