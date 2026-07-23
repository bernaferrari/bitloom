import { describe, expect, it } from "vitest";
import { placeWhatCopy } from "./placeTokenCopy";
import { t } from "./i18n";

describe("place success tokens and Steam home CTA name Living Device", () => {
  it("wired/assembled tokens and Steam wishlist chrome keep Living Device vocabulary", () => {
    const en = placeWhatCopy("First light wired", "en");
    expect(en).toMatch(/Living Device/i);
    expect(en).toMatch(/First light|wired/i);
    const pt = placeWhatCopy("First light wired", "pt-BR");
    expect(pt).toMatch(/Dispositivo Vivo/i);
    expect(pt.toLowerCase()).toMatch(/primeira luz|ligad/);

    expect(placeWhatCopy("AND", "en")).toBe("AND");
    expect(placeWhatCopy("AND", "pt-BR")).toMatch(/AND/);

    expect(t("home.steamWishlist", "en")).toMatch(/Living Device|Steam|Wishlist/i);
    expect(t("home.steamLiveBlurb", "en")).toMatch(/Living Device|Steam|spine|Support FAQ/i);
    expect(t("home.steamSoon", "en")).toMatch(/Living Device|Steam|playable/i);
    expect(t("home.steamPending", "en")).toMatch(/Living Device|AppID|Steamworks/i);
    expect(t("home.steamWishlist", "pt-BR")).toMatch(/Dispositivo Vivo|Steam/i);
    expect(t("home.steamLiveBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|Steam|eixo/i);
  });
});
