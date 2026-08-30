import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  openStudioMission,
  shouldForceMissionSeed,
  unknownMissionStatus,
  type StudioOpenMissionPorts,
} from "./studioOpenMission";
import type { Mission } from "../lib/missions";

function mission(overrides: Partial<Mission> = {}): Mission {
  return {
    id: "sf.and",
    title: "AND",
    blurb: "",
    goal: "",
    reward: "",
    inputs: ["A"],
    outputs: ["Y"],
    rows: [{ in: { A: "0" }, out: { Y: "0" } }],
    ...overrides,
  };
}

function stubPorts(overrides: Partial<StudioOpenMissionPorts> = {}): StudioOpenMissionPorts {
  return {
    locale: "en",
    projectId: "p1",
    missions: [mission()],
    completedMissions: () => [],
    currentStage: () => undefined,
    campaignForUnlocks: () => ({ completed: [] }),
    unlockedCapsuleIds: () => new Set(["sf.and"]),
    capsuleLockedReason: () => null,
    persistLabHint: () => undefined,
    setLabHint: () => undefined,
    setStatus: () => undefined,
    openMissionRail: () => undefined,
    clearFreePlay: () => undefined,
    persistWorkspaceMode: () => undefined,
    setActiveMission: () => undefined,
    setBlueprintMode: () => undefined,
    clearLivingSeed: () => undefined,
    syncMissionUi: () => undefined,
    seedForMissionId: () => undefined,
    seedMissionBoard: () => undefined,
    setMissionCheck: () => undefined,
    missionCopyTitle: (current) => current.title,
    setEdgeWave: () => undefined,
    simRunning: () => false,
    setSimRunning: () => undefined,
    requirePrediction: () => false,
    focusPresentation: () => undefined,
    focusPrediction: () => undefined,
    bumpCheck: () => undefined,
    queueMicrotask: (task) => task(),
    ...overrides,
  };
}

describe("studio open mission", () => {
  it("reports unknown mission ids", () => {
    expect(unknownMissionStatus("en", "missing")).toBe(
      t("status.unknownMission", "en").replace("{id}", "missing"),
    );
    expect(openStudioMission("missing", undefined, stubPorts())).toBe(false);
  });

  it("blocks locked capsules and opens unlocked ones", () => {
    const events: string[] = [];
    expect(
      openStudioMission(
        "sf.and",
        undefined,
        stubPorts({
          unlockedCapsuleIds: () => new Set(),
          setStatus: (status) => events.push(status),
          openMissionRail: () => events.push("rail"),
        }),
      ),
    ).toBe(false);
    expect(events).toContain("rail");
    expect(
      openStudioMission(
        "sf.and",
        { forceSeed: false },
        stubPorts({
          setActiveMission: (current) => events.push(`open:${current.id}`),
        }),
      ),
    ).toBe(true);
    expect(events).toContain("open:sf.and");
  });

  it("does not force-seed blueprint or static desks", () => {
    expect(
      shouldForceMissionSeed(mission({ scaffold: "blueprint", seed: "and" }), "and", true),
    ).toBe(false);
    expect(shouldForceMissionSeed(mission({ kind: "static_cert", seed: "and" }), "and", true)).toBe(
      false,
    );
    expect(shouldForceMissionSeed(mission({ seed: "and" }), "and", true)).toBe(true);
  });
});
