import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("command palette copy", () => {
  it("uses concise localized command labels", () => {
    expect(t("cmd.toolMove", "en")).toBe("Select tool");
    expect(t("cmd.toolPlace", "en")).toBe("Place component");
    expect(t("cmd.runSim", "en")).toBe("Run simulation");
    expect(t("cmd.toolMove", "pt-BR")).toBe("Ferramenta de seleção");
    expect(t("cmd.runSim", "pt-BR")).toBe("Executar simulação");
    expect(t("cmd.noResults", "en")).toBe("No commands found");
  });

  it("keeps mission scaffold domain language independent from shell copy", () => {
    expect(t("mission.scaffoldLiving", "en")).toMatch(/Living Device/i);
    expect(t("mission.scaffoldLiving", "en")).not.toBe("living");
    expect(t("mission.scaffoldBlueprint", "en")).toMatch(/Blueprint|Living Device/i);
    expect(t("mission.capsules", "en")).toMatch(/Living Device/i);
    expect(t("mission.scaffoldLiving", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
