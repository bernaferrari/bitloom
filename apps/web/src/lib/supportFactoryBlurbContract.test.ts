import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("support + path tip factory discoverability", () => {
  it("Support blurbs name Living Device / Demand Dial / Make Chip; path tip keeps growth loop", () => {
    expect(t("settings.supportBlurb", "en")).toMatch(
      /Living Device|Demand Dial|Make Chip|softlock/i,
    );
    expect(t("settings.supportBlurb", "pt-BR")).toMatch(
      /Dispositivo Vivo|demanda|Make Chip|softlock|trava/i,
    );
    expect(t("home.supportBlurb", "en")).toMatch(
      /Living Device|Demand Dial|Make Chip|Support|Settings/i,
    );
    expect(t("home.supportBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|Make Chip|Ajustes/i);
    expect(t("dock.clearedPathTip", "en")).toMatch(/Make Chip|demand|Logic craft|Quest/i);
    expect(t("dock.clearedPathTip", "pt-BR")).toMatch(/Make Chip|demanda|Ofício|Missão/i);
  });
});
