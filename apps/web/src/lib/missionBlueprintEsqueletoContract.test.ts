import { describe, expect, it } from "vitest";
import { missionCopy, scaffoldHintCopy } from "./missionCopy";
import { difficultyCopy } from "./pathCopy";
import { t } from "./i18n";

describe("mission/path Blueprint titles use Esqueleto in pt-BR", () => {
  it("static OR mission title + scaffold hints", () => {
    const m = missionCopy("sf.or-static", "pt-BR", {
      title: "Blueprint: any path",
      desire: "x",
      goal: "y",
      blurb: "z",
    });
    expect(m.title).toMatch(/^Esqueleto:/i);
    expect(m.title).not.toMatch(/Blueprint/i);
    expect(m.desire.toLowerCase()).toMatch(/revisão de projeto|offline/);
    const h = scaffoldHintCopy(
      "sf.datapath1",
      "pt-BR",
      "Blueprint: name IF/ID/EX/MEM/WB jobs.",
    );
    expect(h).toMatch(/^Esqueleto:/i);
    expect(h).not.toMatch(/Blueprint/i);
    const orH = scaffoldHintCopy("sf.or-static", "pt-BR", "Blueprint: fill OR notes.");
    expect(orH).toMatch(/^Esqueleto:/i);
  });

  it("hardline difficulty + static tip Voltage", () => {
    const d = difficultyCopy("hardline", "pt-BR", { title: "Hardline", blurb: "Blueprint first" });
    expect(d.blurb).toMatch(/Esqueleto primeiro/i);
    expect(d.blurb).not.toMatch(/Blueprint/i);
    expect(t("path.staticTip", "pt-BR")).toMatch(/Tensão|tensão/);
    expect(t("path.staticTip", "pt-BR")).not.toMatch(/\bVoltage\b/);
    // EN mission base still Blueprint when locale en
    expect(
      missionCopy("sf.or-static", "en", {
        title: "Blueprint: any path",
        desire: "x",
        goal: "y",
        blurb: "z",
      }).title,
    ).toMatch(/Blueprint/i);
  });
});
