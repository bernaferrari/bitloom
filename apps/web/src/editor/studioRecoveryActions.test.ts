import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  applyFreePlayWorkspace,
  applyProgressReset,
  applyQuestHint,
  questHintStatus,
} from "./studioRecoveryActions";
import {
  controllerTipVisible,
  gamepadHintVisible,
  keyboardTipVisible,
  postBossKickerForStage,
  recoveryCompletedSet,
  stuckWhyAvailable,
} from "./studioRecoveryView";

describe("studio recovery actions", () => {
  it("enters free play and opens the quest rail", () => {
    const events: string[] = [];
    applyFreePlayWorkspace({
      setActiveMission: () => events.push("mission"),
      setActiveMissionId: (id) => events.push(`id:${id}`),
      persistWorkspaceMode: (mode) => events.push(mode),
      setBlueprintMode: (enabled) => events.push(`bp:${enabled}`),
      setMissionCheck: () => events.push("check"),
      setInspectorTab: (tab) => events.push(tab),
      setRightPanelOpen: (open) => events.push(`open:${open}`),
      setStatus: (message) => events.push(message),
      locale: "en",
    });
    expect(events).toEqual([
      "mission",
      "id:",
      "freeplay",
      "bp:false",
      "check",
      "mission",
      "open:true",
      `${t("status.spineComplete", "en")} · ${t("status.freePlay", "en")}`,
    ]);
  });

  it("records a quest hint and returns coach status", () => {
    const ids: string[] = [];
    const status = applyQuestHint({
      mission: { id: "sf.and", hint: "wire A" },
      locale: "en",
      failRowMissing: true,
      recordHint: (id) => ids.push(id),
      scaffoldHint: (current) => current.hint ?? "",
    });
    expect(ids).toEqual(["sf.and"]);
    expect(status).toBe("wire A");
    expect(questHintStatus("en", "", true)).toBe(t("status.readCoachTip", "en"));
  });

  it("resets progress and reloads", () => {
    const events: string[] = [];
    applyProgressReset({
      resetLocalProgress: (scope) => events.push(scope),
      clearStuck: () => events.push("stuck"),
      setStatus: (message) => events.push(message),
      locale: "en",
      reload: () => events.push("reload"),
    });
    expect(events).toEqual(["progress", "stuck", t("status.progressResetQuest", "en"), "reload"]);
  });

  it("builds recovery view flags and kickers", () => {
    expect([...recoveryCompletedSet(["a"], ["b"])].sort()).toEqual(["a", "b"]);
    expect(stuckWhyAvailable("oscillation", 0, false)).toBe(true);
    expect(stuckWhyAvailable("mismatch", 0, false)).toBe(false);
    expect(stuckWhyAvailable("mismatch", 1, false)).toBe(true);
    expect(
      keyboardTipVisible({
        keyboardTip: true,
        gamepadConnected: false,
        pausedStudio: false,
        celebrate: false,
        clearedToast: false,
        primaryAssembleCoach: false,
      }),
    ).toBe(true);
    expect(
      keyboardTipVisible({
        keyboardTip: true,
        gamepadConnected: true,
        pausedStudio: false,
        celebrate: false,
        clearedToast: false,
        primaryAssembleCoach: false,
      }),
    ).toBe(false);
    expect(controllerTipVisible(true, true, false)).toBe(true);
    expect(gamepadHintVisible(false, true, false)).toBe(true);
    expect(postBossKickerForStage("core", "en")).toBe("Core lab");
    expect(postBossKickerForStage("timing", "en")).toBe("Timing");
    expect(postBossKickerForStage(2, "en")).toMatch(/2/);
  });
});
