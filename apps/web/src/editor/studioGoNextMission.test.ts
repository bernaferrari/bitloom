import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import { goStudioNextMission, type StudioGoNextMissionPorts } from "./studioGoNextMission";
import type { Mission } from "../lib/missions";

function mission(id: string, overrides: Partial<Mission> = {}): Mission {
  return {
    id,
    title: id,
    blurb: "",
    goal: "",
    reward: "",
    inputs: ["A"],
    outputs: ["Y"],
    rows: [{ in: { A: "0" }, out: { Y: "0" } }],
    ...overrides,
  };
}

function stubPorts(overrides: Partial<StudioGoNextMissionPorts> = {}): StudioGoNextMissionPorts {
  return {
    locale: "en",
    current: mission("sf.and"),
    markNextOnboard: () => undefined,
    campaign: () => ({ completed: ["sf.and"] }),
    unlockedIds: () => new Set(["sf.and", "sf.or"]),
    catalog: [mission("sf.and"), mission("sf.or")],
    capsuleLockedReason: () => null,
    setStatus: () => undefined,
    openMissionRail: () => undefined,
    markCertFinished: () => undefined,
    bumpCheck: () => undefined,
    stayOnClear: () => false,
    persistWorkspaceMode: () => undefined,
    setActiveMission: () => undefined,
    resetPredGate: () => undefined,
    setActiveMissionId: () => undefined,
    patchSession: () => undefined,
    setMissionCheckGate: () => undefined,
    setBlueprintMode: () => undefined,
    isBlueprintDesk: () => false,
    setMissionCheck: () => undefined,
    setMissionOpen: () => undefined,
    clearSelection: () => undefined,
    persistActiveId: () => undefined,
    missionTitle: (current) => current.title,
    openMissionById: () => undefined,
    ...overrides,
  };
}

describe("studio go next mission", () => {
  it("does nothing without an active mission", () => {
    const events: string[] = [];
    goStudioNextMission(
      stubPorts({
        current: null,
        openMissionById: (id) => events.push(id),
      }),
    );
    expect(events).toEqual([]);
  });

  it("opens the next unlocked mission with a forced seed", () => {
    const events: string[] = [];
    goStudioNextMission(
      stubPorts({
        openMissionById: (id, opts) => events.push(`${id}:${opts.forceSeed}`),
        setMissionOpen: (open) => events.push(`open:${open}`),
        persistActiveId: (id) => events.push(`persist:${id}`),
      }),
    );
    expect(events).toEqual(["sf.or:true", "open:true", "persist:sf.or"]);
  });

  it("keeps the current Living Device when stay-on-clear is set", () => {
    const events: string[] = [];
    goStudioNextMission(
      stubPorts({
        stayOnClear: () => true,
        setActiveMission: (current) => events.push(`meta:${current.id}`),
        openMissionById: (id) => events.push(`seed:${id}`),
      }),
    );
    expect(events).toEqual(["meta:sf.or"]);
    expect(events.join()).not.toContain("seed:");
  });

  it("reports when no further missions remain", () => {
    const events: string[] = [];
    goStudioNextMission(
      stubPorts({
        unlockedIds: () => new Set(["sf.and"]),
        catalog: [mission("sf.and")],
        setStatus: (status) => events.push(status),
      }),
    );
    expect(events).toEqual([t("status.noFurtherMissions", "en")]);
  });

  it("keeps a finished circuit instead of automatically replaying a completed lesson", () => {
    const events: string[] = [];
    goStudioNextMission(
      stubPorts({
        campaign: () => ({ completed: ["sf.and", "sf.or"] }),
        openMissionById: (id) => events.push(`seed:${id}`),
        setStatus: (status) => events.push(status),
      }),
    );
    expect(events).toEqual([t("status.noFurtherMissions", "en")]);
  });
});
