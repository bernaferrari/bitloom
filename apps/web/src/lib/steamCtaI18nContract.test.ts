import { describe, expect, it } from "vitest";
import { steamHomeCta } from "./steamStore";
import { t, uiText } from "./i18n";

describe("steam home CTA i18n", () => {
  it("live and pending CTAs use message keys", () => {
    const live = steamHomeCta(480, "pt-BR");
    expect(live.ready).toBe(true);
    expect(live.label).toBe(uiText("home.steamWishlist", "pt-BR"));
    expect(live.blurb).toBe(uiText("home.steamLiveBlurb", "pt-BR"));
    expect(live.label).not.toBe(t("home.steamWishlist", "en"));
    const pending = steamHomeCta(0, "pt-BR");
    expect(pending.ready).toBe(false);
    expect(pending.href).toBeNull();
    expect(pending.label).toBe(uiText("home.steamSoon", "pt-BR"));
    expect(pending.blurb).toBe(uiText("home.steamPending", "pt-BR"));
  });
});
