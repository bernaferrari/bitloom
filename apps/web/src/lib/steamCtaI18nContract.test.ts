import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { steamHomeCta } from "./steamStore";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, "steamStore.ts"), "utf8");

describe("steam home CTA i18n", () => {
  it("live and pending CTAs use message keys", () => {
    expect(src).toMatch(/home\.steamWishlist/);
    expect(src).toMatch(/home\.steamLiveBlurb/);
    expect(src).toMatch(/home\.steamSoon|home\.steamPending/);
    expect(src).not.toMatch(/Wishlist on Steam/);
    const live = steamHomeCta(480, "pt-BR");
    expect(live.ready).toBe(true);
    expect(live.label).toBe(t("home.steamWishlist", "pt-BR"));
    expect(live.blurb).toBe(t("home.steamLiveBlurb", "pt-BR"));
    expect(live.label).not.toBe(t("home.steamWishlist", "en"));
    const pending = steamHomeCta(0, "pt-BR");
    expect(pending.ready).toBe(false);
    expect(pending.href).toBeNull();
  });
});
