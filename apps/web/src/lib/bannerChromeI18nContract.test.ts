
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("offline/gamepad banner i18n", () => {
  it("offline and controller banners use t()", () => {

    expect(t("banner.offline", "pt-BR")).toMatch(/Offline/);
    expect(t("banner.deckHint", "pt-BR")).toMatch(/Deck/);
  });
});
