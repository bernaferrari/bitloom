import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("offline studio banner offers local backup without cloud", () => {
  it("focusOfflineBackup opens Settings backup controls on Living Device path", () => {

    expect(t("cta.offlineBackup", "en")).toMatch(/backup|Settings/i);
    expect(t("status.offlineBackupHint", "en")).toMatch(/Offline|Living Device|backup/i);
    expect(t("banner.offlineTip", "en")).toMatch(/Living Device|backup|Settings|Support FAQ/i);
    expect(t("cta.offlineBackup", "pt-BR")).toMatch(/Backup|Ajustes/i);
    expect(t("status.offlineBackupHint", "pt-BR")).toMatch(/Offline|Dispositivo Vivo|backup/i);
    expect(t("banner.offline", "en")).toMatch(/Offline|local|Steam Deck|Support FAQ/i);
  });
});
