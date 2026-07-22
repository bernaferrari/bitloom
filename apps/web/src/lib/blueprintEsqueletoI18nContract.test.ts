import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { missionCheckMessageCopy } from "./missionCheckCopy";
import { localizeCoachFace } from "./coachFaceCopy";

describe("blueprint PT uses esqueleto; carry dual on face", () => {
  it("desk + status chrome", () => {
    expect(t("mission.blueprintDesk", "pt-BR")).toMatch(/Mesa de esqueleto/i);
    expect(t("mission.blueprintDesk", "pt-BR")).not.toMatch(/blueprint/i);
    expect(t("status.blueprintColon", "pt-BR")).toMatch(/Esqueleto:/i);
    expect(t("menu.saveBlueprint", "pt-BR")).toMatch(/Salvar esqueleto/i);
    expect(t("coach.gate1Boss", "pt-BR")).toMatch(/Mesa de esqueleto/i);
    expect(t("status.gate1BossStatic", "pt-BR")).toMatch(/esqueleto/i);
    // EN keeps Blueprint
    expect(t("mission.blueprintDesk", "en")).toMatch(/Blueprint/i);
  });

  it("syllabus / arch datapath wording", () => {
    expect(t("home.syllabusTeaser", "pt-BR")).toMatch(/caminho de dados/i);
    expect(t("home.syllabusTeaser", "pt-BR")).not.toMatch(/\bdatapath\b/i);
    expect(t("syllabus.week4Title", "pt-BR")).toMatch(/Caminho de dados/i);
    expect(t("arch.tipBlurb", "pt-BR")).toMatch(/caminho de dados/i);
    expect(t("coach.structTitle", "pt-BR")).toMatch(/Caminho de dados/i);
  });

  it("full-adder check + carry face dual", () => {
    const msg = missionCheckMessageCopy(
      "Full-adder needs 2×XOR, 2×AND, and OR (Sum = A⊕B⊕Cin, Cout = majority)",
      "pt-BR",
    );
    expect(msg).toMatch(/Somador completo/i);
    expect(msg).toMatch(/Soma =/);
    expect(msg).not.toMatch(/\bFull-adder\b/);
    const face = localizeCoachFace(
      "Both 1 -> carry out. Sum bit is 0 - place-value moves left.",
      "pt-BR",
    );
    expect(face.toLowerCase()).toMatch(/carry\/vai-um|vai-um/);
  });
});
