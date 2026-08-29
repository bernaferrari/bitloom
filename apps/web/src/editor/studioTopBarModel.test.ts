import { describe, expect, it } from "vitest";
import { t } from "../lib/i18n";
import {
  confirmAndReset,
  createStudioTopBarCommandHandler,
  languageStatus,
  muteStatus,
  persistStudioFlag,
  studioMuteAttr,
  studioMuteLabel,
  studioMoreMenuId,
  studioPauseTitle,
  studioRedoTitle,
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
    expect(studioPauseTitle("en")).toMatch(/Esc/);
    expect(studioMuteLabel("en", true)).toBe(t("settings.unmuteSounds", "en"));
    expect(studioMoreMenuId()).toBe("studio-more-command-menu");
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
