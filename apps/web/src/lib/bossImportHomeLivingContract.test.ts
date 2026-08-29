import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("boss static, import, and home chrome name Living Device", () => {
  it("boss finale, desk-missing, Logisim import, place, and home teaser keep Living Device vocabulary", () => {
    expect(t("status.bossStaticNotes", "en")).toMatch(/Living Device|STATIC|Submit|dark/i);
    expect(t("status.bossNotesIncomplete", "en")).toMatch(/Living Device|Boss notes|dark/i);
    expect(t("status.staticFinaleQuest", "en")).toMatch(/Living Device|STATIC|Quest|offline/i);
    expect(t("status.staticFinaleSubmit", "en")).toMatch(/Living Device|STATIC|dark/i);
    expect(t("status.gate1BossStatic", "en")).toMatch(/Living Device|STATIC|Blueprint|offline/i);
    expect(t("status.gate1BossCleared", "en")).toMatch(/Living Device|boss|spine|lamps/i);
    expect(t("status.livingHalfCleared", "en")).toMatch(/Living Device|STATIC|dark/i);
    expect(t("status.bossStaticDeskMissing", "en")).toMatch(/Living Device|desk|dark/i);
    expect(t("status.kmapDeskMissing", "en")).toMatch(/Living Device|K-map|dark/i);
    expect(t("status.setupHoldDeskMissing", "en")).toMatch(/Living Device|Setup|dark/i);
    expect(t("status.staticDeskMissing", "en")).toMatch(/Living Device|Static|dark/i);
    expect(t("status.kmapNotesIncomplete", "en")).toMatch(/Living Device|K-map|dark/i);
    expect(t("status.logisimImportFailed", "en")).toMatch(/Living Device|Logisim|fabric/i);
    expect(t("status.importedParts", "en")).toMatch(/Living Device|Imported|Test structure/i);
    expect(t("status.importClassified", "en")).toMatch(/Living Device|classified|fabric/i);
    expect(t("status.logisimCirc", "en")).toMatch(/Living Device|Logisim|fabric/i);
    expect(t("status.clickPlace", "en")).toMatch(/Living Device|place|Wire|Run/i);
    expect(t("status.contractFrame", "en")).toMatch(/Living Device|Contract|law/i);
    expect(t("coach.gate1Boss", "en")).toMatch(/Living Device|NAND|Blueprint/i);
    expect(t("home.hero3", "en")).toMatch(/Living Device|lamps|computers/i);
    expect(t("home.syllabusTeaser", "en")).toMatch(/Living Device|boolean|datapath|MIT/i);
    expect(t("home.steamPending", "en")).toMatch(/Living Device|Steam|AppID/i);
    expect(t("home.eyebrow", "en")).toMatch(/Living Device|CMOS|CPU/i);
    expect(t("rail.openElectiveRing", "en")).toMatch(/Living Device|elective|physics/i);
    expect(t("share.logisimHelp", "en")).toMatch(/Living Device|classified|circ/i);
    expect(t("status.bossStaticNotes", "pt-BR")).toMatch(
      /Dispositivo Vivo|Chefe|ESTÁTICO|apagado/i,
    );
    expect(t("status.gate1BossStatic", "pt-BR")).toMatch(
      /Dispositivo Vivo|Portão|Mesa de esqueleto/i,
    );
    expect(t("status.clickPlace", "pt-BR")).toMatch(/Dispositivo Vivo|área de desenho|Fio|Rodar/i);
    expect(t("home.hero3", "pt-BR")).toMatch(/Dispositivo Vivo|lâmpadas|computadores/i);
  });
});
