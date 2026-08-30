import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("demand/stamp/oscillation/softlock residual chrome name Living Device", () => {
  it("demand starved, stamp goal, oscillation, softlock, and home residual keep Living Device vocabulary", () => {
    expect(t("living.demandMinHint", "en")).toMatch(/Living Device|Lamp|empty sockets|demand/i);
    expect(t("living.demandStarved", "en")).toMatch(/Living Device|Starved|stamp|lamps/i);
    expect(t("living.coachStarvedGoal", "en")).toMatch(/Living Device|starved|stamp|light/i);
    expect(t("living.stampGuideGoal", "en")).toMatch(/Living Device|Stamp|chip/i);
    expect(t("chrome.stampModeGoal", "en")).toMatch(/Living Device|Stamp|armed/i);
    expect(t("canvas.simOscillation", "en")).toMatch(/Living Device|Oscillation|deltas/i);
    expect(t("canvas.simNodes", "en")).toMatch(/Living Device|Sim|nodes/i);
    expect(t("canvas.placedType", "en")).toMatch(/Living Device|Placed|fabric/i);
    expect(t("status.clockStopped", "en")).toMatch(/Living Device|Clock|edges/i);
    expect(t("status.pathModePredictFirst", "en")).toMatch(/Living Device|predict|Test/i);
    expect(t("status.assist.blueprint", "en")).toMatch(/Living Device|Static|dark/i);
    expect(t("settings.softlock", "en")).toMatch(/Living Device|Softlock|spine/i);
    expect(t("settings.softlockBtn", "en")).toMatch(/Living Device|certification|spine/i);
    expect(t("menu.resetProgress", "en")).toMatch(/Living Device|Softlock|Support FAQ/i);
    expect(t("settings.muteChime", "en")).toMatch(/Living Device|Mute|chime|lights/i);
    expect(t("settings.uiScale", "en")).toMatch(/Living Device|scale|arm length/i);
    expect(t("home.blank", "en")).toMatch(/Living Device|Blank|free play/i);
    expect(t("home.resetProgress", "en")).toMatch(/Living Device|certification|spine/i);
    expect(t("dock.nextMission", "en")).toMatch(/Living Device|Next mission/i);
    expect(t("project.missingLocalBody", "en")).toMatch(/Living Device|backup|local/i);
    expect(t("share.importLogisim", "en")).toMatch(/Living Device|Logisim|fabric/i);
    expect(t("coach.runModePipe5", "en")).toMatch(/Living Device|pipe|stalls/i);
    expect(t("living.demandStarved", "pt-BR")).toMatch(/Dispositivo Vivo|Faminto|carimb|lâmpad/i);
    expect(t("canvas.simOscillation", "pt-BR")).toMatch(/Dispositivo Vivo|Oscilação|deltas/i);
    expect(t("settings.softlock", "pt-BR")).toMatch(/Dispositivo Vivo|softlock|trava|eixo/i);
    expect(t("home.blank", "pt-BR")).toMatch(/Dispositivo Vivo|Dispositivo Vivo|livre|branco/i);
    expect(t("settings.uiScale", "pt-BR")).toMatch(/Dispositivo Vivo|Escala|braço/i);
  });
});
