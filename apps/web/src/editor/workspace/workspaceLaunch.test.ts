import { describe, expect, it } from "vitest";
import { resolveWorkspaceLaunch } from "./workspaceLaunch";

describe("resolveWorkspaceLaunch", () => {
  it("keeps the preserved first machine free of the next sheet's mission and seed", () => {
    expect(
      resolveWorkspaceLaunch({
        circuitId: "first",
        metadata: {
          experience: "play",
          playFirstMachineCircuitId: "first",
          missionId: "sf.counter4",
          workspaceMode: "mission",
        },
        sessionFreePlay: false,
        sessionMissionId: "sf.pwm2",
        sessionSeed: "pwm2",
      }),
    ).toEqual({ blank: false, freePlay: true, missionId: null, seed: null });
  });

  it("keeps durable free-play semantics without session state", () => {
    expect(
      resolveWorkspaceLaunch({
        metadata: { workspaceMode: "freeplay" },
        sessionFreePlay: false,
        sessionMissionId: null,
        sessionSeed: null,
      }),
    ).toMatchObject({ freePlay: true, blank: true, missionId: null });
  });

  it("lets an explicit mission identity override free-play hints", () => {
    expect(
      resolveWorkspaceLaunch({
        metadata: { workspaceMode: "freeplay", missionId: "sf.and" },
        sessionFreePlay: true,
        sessionMissionId: "sf.blink",
        sessionSeed: "blank",
      }),
    ).toMatchObject({ freePlay: false, missionId: "sf.blink" });
  });

  it("reopens a durable mission without one-shot session hints", () => {
    expect(
      resolveWorkspaceLaunch({
        metadata: { workspaceMode: "mission", missionId: "sf.reg-hold" },
        sessionFreePlay: false,
        sessionMissionId: null,
        sessionSeed: null,
      }),
    ).toMatchObject({ freePlay: false, missionId: "sf.reg-hold" });
  });
});
