import { describe, expect, it } from "vitest";
import {
  clockEdgeStatusLine,
  isBlueprintDeskMission,
  missionUiSessionPatch,
  missionWantsTimedPath,
  nudgeSelectionDelta,
  pocketStampPosition,
  postWireActionStatus,
  scaffoldBannerBody,
  scaffoldBannerTone,
  nextNamedVersions,
  shouldOpenArchLab,
  shouldPromoteTimingCoach,
  shouldResetCmosOnOpen,
} from "./studioMissionUi";

describe("studio mission / place leftovers", () => {
  it("flags timing-spine missions and blueprint desks", () => {
    expect(missionWantsTimedPath("sf.setup-hold")).toBe(true);
    expect(missionWantsTimedPath("sf.timing-delay")).toBe(true);
    expect(missionWantsTimedPath("sf.factory-crossroads")).toBe(true);
    expect(missionWantsTimedPath("sf.and")).toBe(false);
    expect(isBlueprintDeskMission({ scaffold: "blueprint", kind: "lab", track: "lab" })).toBe(true);
    expect(isBlueprintDeskMission({ scaffold: "living", kind: "static_cert", track: "lab" })).toBe(
      true,
    );
    expect(isBlueprintDeskMission({ scaffold: "living", kind: "lab", track: "explain" })).toBe(
      true,
    );
    expect(isBlueprintDeskMission({ scaffold: "living", kind: "lab", track: "lab" })).toBe(false);
  });

  it("stamps pocket modules on a 5-wide grid and nudges by grid steps", () => {
    expect(pocketStampPosition(0)).toEqual({ x: 180, y: 180 });
    expect(pocketStampPosition(5)).toEqual({ x: 180, y: 216 });
    expect(nudgeSelectionDelta("left", 1, 8)).toEqual({ dx: -8, dy: 0 });
    expect(nudgeSelectionDelta("down", 4, 8)).toEqual({ dx: 0, dy: 32 });
  });

  it("maps post-wire kinds onto status keys", () => {
    expect(postWireActionStatus("boss-living")).toBe("status.livingHalfCleared");
    expect(postWireActionStatus("boss-static")).toBe("status.staticFinaleQuest");
    expect(postWireActionStatus("complete")).toBe("status.connectedHolds");
    expect(postWireActionStatus("predict")).toBe("status.connectedMatches");
    expect(postWireActionStatus("fail")).toBeNull();
    expect(postWireActionStatus(null)).toBeNull();
  });

  it("patches mission-open session and clock-edge status", () => {
    expect(missionUiSessionPatch("sf.cmos-inv", true, "living", "lab")).toMatchObject({
      missionId: "sf.cmos-inv",
      cmosForgeOpened: false,
      predictionLocked: false,
      blueprintMode: false,
    });
    expect(shouldResetCmosOnOpen("sf.cmos-inv")).toBe(true);
    expect(shouldOpenArchLab("sf.rv32i-sum")).toBe(true);
    expect(shouldPromoteTimingCoach({ code: "setup" })).toBe(true);
    expect(clockEdgeStatusLine("rise", { code: "setup", blurb: "late D" })).toContain("late D");
    expect(scaffoldBannerTone("blueprint", false)).toBe("violet");
    expect(scaffoldBannerTone("limited", false)).toBe("amber");
    expect(scaffoldBannerTone("predict", true)).toBe("amber");
    expect(
      scaffoldBannerBody({
        allowSim: true,
        liveValues: false,
        requirePrediction: true,
        whyEnabled: false,
        live: "live",
        probes: "probes",
        frozen: "frozen",
        predict: " · pred",
        whyOff: " · why",
      }),
    ).toBe("probes · pred · why");
    expect(nextNamedVersions(["a", "b"], "c", 2)).toEqual(["c", "a"]);
  });
});
