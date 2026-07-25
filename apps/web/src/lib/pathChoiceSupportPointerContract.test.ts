import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("path choice tips point at Support FAQ", () => {
  it("picker/toast/delayed tips and FAQ pathChoice stay aligned", () => {
    for (const key of ["path.pickerTip", "toast.pathChoiceBlurb", "home.pathDelayedTip"] as const) {
      expect(t(key, "en")).toMatch(/Support FAQ/i);
      expect(t(key, "pt-BR")).toMatch(/Suporte/i);
    }
    expect(t("path.pickerTip", "en").toLowerCase()).toMatch(/lock|depth|path/);
    const path = supportFaqItems("en").find((x) => x.id === "pathChoice")!;
    expect(path.a.toLowerCase()).toMatch(/path|lock|architecture/);
    const setup = readFileSync(join(root, "apps/desktop/steam/SETUP_APPID.md"), "utf8");
    expect(setup).toMatch(/steam:ship-check/);
    expect(setup).toMatch(/readyForNinetyPlusClaim|90%/);
  });
});
