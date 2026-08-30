import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  confirmAndReset,
  createStudioTopBarCommandHandler,
  createStudioTopBarUtilityHandler,
  languageStatus,
  muteStatus,
  persistStudioFlag,
  studioMoreLabel,
  studioMuteAttr,
  studioMuteLabel,
  studioMoreMenuId,
  studioRedoTitle,
  studioTopBarUtilityItems,
  studioUndoTitle,
} from "./studioTopBarModel";

describe("studio top bar model", () => {
  it("routes more-menu commands after closing the menu", () => {
    const events: string[] = [];
    const handle = createStudioTopBarCommandHandler({
      closeMore: () => events.push("close"),
      runSim: () => events.push("run"),
      openMission: () => events.push("mission"),
      openDebug: () => events.push("debug"),
      exportVhdl: () => events.push("vhdl"),
      exportVerilog: () => events.push("verilog"),
      exportBlif: () => events.push("blif"),
      runAgent: () => events.push("ai"),
      saveBlueprint: () => events.push("blueprint"),
      foldModule: () => events.push("fold"),
      openAchievements: () => events.push("achievements"),
      openSettings: () => events.push("settings"),
      openSupport: () => events.push("support"),
      openResetViaSupport: () => events.push("reset"),
      saveVersion: () => events.push("checkpoint"),
    });
    handle("debug");
    handle("fold");
    expect(events).toEqual(["close", "debug", "close", "fold"]);
  });

  it("localizes mute and language status", () => {
    expect(muteStatus("en", true)).toBe(t("status.soundMuted", "en"));
    expect(languageStatus("pt-BR")).toBe(t("status.languagePt", "pt-BR"));
    expect(studioMuteAttr(true)).toBe("1");
    expect(studioMuteAttr(false)).toBe("0");
    expect(studioUndoTitle("en")).toMatch(/⌘Z/);
    expect(studioRedoTitle("en")).toMatch(/⌘⇧Z/);
    expect(studioMuteLabel("en", true)).toBe("Unmute sounds");
    expect(studioMuteLabel("pt-BR", false)).toBe("Silenciar sons");
    expect(studioMoreMenuId()).toBe("studio-more-command-menu");
    expect(studioMoreLabel("pt-BR")).toBe("Mais");
  });

  it("describes and routes secondary top-bar actions without duplicating their state", () => {
    expect(studioTopBarUtilityItems("en", false, "dark")).toEqual([
      { command: "pause", label: "Pause simulation", shortcut: "Esc" },
      { command: "sound", label: "Mute sounds" },
      { command: "theme", label: "Use light theme" },
    ]);
    expect(studioTopBarUtilityItems("pt-BR", true, "light")).toEqual([
      { command: "pause", label: "Pausar simulação", shortcut: "Esc" },
      { command: "sound", label: "Reativar sons" },
      { command: "theme", label: "Usar tema escuro" },
    ]);

    const events: string[] = [];
    const handle = createStudioTopBarUtilityHandler({
      closeMore: () => events.push("close"),
      pause: () => events.push("pause"),
      toggleSound: () => events.push("sound"),
      toggleTheme: () => events.push("theme"),
    });
    handle("sound");
    handle("theme");
    expect(events).toEqual(["close", "sound", "close", "theme"]);
  });

  it("persists a studio flag without throwing when storage is missing", () => {
    expect(() => persistStudioFlag("circuit-studio.perf", true)).not.toThrow();
  });

  it("runs the reset action only after confirm", () => {
    const events: string[] = [];
    const previous = globalThis.confirm;
    globalThis.confirm = () => false;
    confirmAndReset(
      "no",
      () => events.push("apply"),
      () => events.push("after"),
    );
    globalThis.confirm = () => true;
    confirmAndReset(
      "yes",
      () => events.push("apply"),
      () => events.push("after"),
    );
    globalThis.confirm = previous;
    expect(events).toEqual(["apply", "after"]);
  });
});
