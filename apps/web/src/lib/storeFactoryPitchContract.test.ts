import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("Steam store + FAQ factory pitch", () => {
  it("sells Signal Foundry factory loop, not bare Logisim clone", () => {
    const store = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.md"), "utf8");
    const storePt = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.pt-BR.md"), "utf8");
    const faq = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.md"), "utf8");
    const faqPt = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.pt-BR.md"), "utf8");
    const stranger = readFileSync(join(root, "apps/desktop/steam/STRANGER_PANEL.md"), "utf8");

    for (const doc of [store, storePt]) {
      expect(doc).toMatch(/Signal Foundry/);
      expect(doc).toMatch(/Make Chip/);
      expect(doc).toMatch(/Demand|demanda|Living Device|Dispositivo Vivo/i);
      expect(doc).not.toMatch(/Circuit Studio/);
    }
    expect(faq).toMatch(/Living Device|Make Chip|Demand Dial/);
    expect(faqPt).toMatch(/Dispositivo Vivo|Make Chip|demanda/);
    expect(stranger).toMatch(/Living Device|Demand Dial|Make Chip/);
    expect(t("status.foundryFloorFail", "en")).toMatch(/chip floor/i);
    expect(t("home.loopFactory", "en")).toMatch(/Make Chip/);
  });
});
