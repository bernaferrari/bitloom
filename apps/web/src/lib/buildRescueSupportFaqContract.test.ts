import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("build rescue arms placement + Support FAQ self-rescue", () => {
  it("localizes Arm placement and deep-links Support FAQ softlock", () => {
    expect(supportFaqCoverageIds()).toContain("softlock");

    expect(t("status.armPlacement", "en")).toMatch(/Arm|Living Device|\{name\}/i);
    expect(t("status.armPlacement", "pt-BR")).toMatch(/Armar|Dispositivo Vivo|\{name\}/i);
    expect(t("coach.buildRescueSupport", "en")).toMatch(/Support FAQ|Living Device|build rescue/i);
    expect(t("coach.buildRescueSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo|montagem/i);
  });
});
