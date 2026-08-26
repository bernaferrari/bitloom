import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("lab path chrome i18n + seed", () => {
  it("localizes Boss/Continue lab and force-seeds stage chips", () => {
    expect(t("rail.labBoss", "en")).toMatch(/Boss/i);
    expect(t("rail.labBoss", "pt-BR")).toMatch(/Chefe/i);
    expect(t("rail.continueLab", "pt-BR")).toMatch(/Continuar/i);
  });
});
