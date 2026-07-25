import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqItems, supportFaqCoverageIds, gate2TransferCatalog } from "./supportFaq"

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("welcome + support factory pitch", () => {
  it("first paint sells factory loop and FAQ covers Living Device", () => {
    expect(home).toMatch(/welcome\.title|welcome\.body|home\.loopFactory|home\.lede/);
    expect(t("welcome.title", "en")).toMatch(/signal|chip|demand/i);
    expect(t("welcome.body", "en")).toMatch(/Make Chip|Demand Dial|Living Device/i);
    expect(t("welcome.body", "pt-BR")).toMatch(/Make Chip|demanda|Dispositivo Vivo/i);
    expect(t("welcome.enter", "en")).toMatch(/Signal Foundry/i);
    expect(t("home.loopFactory", "en")).toMatch(/Make Chip/);
    expect(supportFaqCoverageIds()).toContain("factory");
    const en = supportFaqItems("en").find((x) => x.id === "factory")!;
    const pt = supportFaqItems("pt-BR").find((x) => x.id === "factory")!;
    expect(en.a).toMatch(/Living Device|Make Chip|Demand/i);
    expect(pt.a).toMatch(/Dispositivo Vivo|Make Chip|demanda/i);
  });
});
