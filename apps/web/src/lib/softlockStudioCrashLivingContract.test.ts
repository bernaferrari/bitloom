import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("softlock/studio/viewer/crash chrome names Living Device", () => {
  it("settings tips, viewer banner, crash recovery are not bare stubs", () => {
    expect(t("settings.softlockTipGoal", "en")).toMatch(/Living Device/i);
    expect(t("settings.studioTipGoal", "en")).toMatch(/Living Device/i);
    expect(t("settings.studioTipBlurb", "en")).toMatch(/Living Device|Make Chip/i);
    expect(t("banner.viewerTip", "en")).toMatch(/Living Device/i);
    expect(t("app.crashTitle", "en")).toMatch(/Living Device/i);
    expect(t("app.crashBody", "en")).toMatch(/Living Device/i);
    expect(t("app.crashHome", "en")).toMatch(/Living Device/i);
    expect(t("settings.softlockTipGoal", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("app.crashTitle", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("banner.viewerTip", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("settings.backupTipGoal", "en")).toMatch(/Living Device/i);
    expect(t("freePlay.tipBlurb", "en")).toMatch(/Living Device/i);

    const root = join(dirname(fileURLToPath(import.meta.url)), "../");
    const app = readFileSync(join(root, "editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/settings\.softlockTipGoal|softlockTip/);
    expect(app).toMatch(/banner\.viewerTip|viewerTip/);
    expect(app).toMatch(/app\.crashTitle|crashTitle/);
  });
});
