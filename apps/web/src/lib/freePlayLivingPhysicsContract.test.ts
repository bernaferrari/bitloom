import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

describe("free play keeps Living Device physics honest", () => {
  it("tip/status/offline aria name Living Device; sandbox entry sets freePlay status", () => {
    expect(t("freePlay.tipBlurb", "en")).toMatch(/Living Device/i);
    expect(t("freePlay.tipBlurb", "en")).toMatch(/physics|truth|budget|hierarchy/i);
    expect(t("freePlay.tipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.freePlay", "en")).toMatch(/Living Device/i);
    expect(t("rail.freePlayTip", "en")).toMatch(/Living Device/i);
    expect(t("share.sandboxMode", "en")).toMatch(/Living Device/i);
    expect(t("banner.offlineAria", "en")).toMatch(/Living Device|Offline/i);
    expect(t("banner.offlineTip", "en")).toMatch(/Living Device/i);

    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    expect(app).toMatch(/data-free-play-sandbox/);
    expect(app).toMatch(/cs:freePlay/);
    expect(app).toMatch(/status\.freePlay/);
    expect(app).toMatch(/freePlay\.tipBlurb/);
    expect(app).toMatch(/data-offline-tip/);
    expect(app).toMatch(/banner\.offlineTip/);
  });
});
