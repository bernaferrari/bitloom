import { describe, expect, it } from "vitest";
import { buildMissionOpenPolicy } from "./missionOpenPolicy";

describe("mission open policy", () => {
  it("routes blueprint and sequential missions to their focused surfaces", () => {
    expect(
      buildMissionOpenPolicy({
        id: "sf.kmap2",
        kind: "static_cert",
        scaffold: "blueprint",
      } as never),
    ).toMatchObject({
      isBlueprint: true,
      sequential: false,
      preferredCoachTab: null,
    });
    expect(
      buildMissionOpenPolicy({
        id: "sf.setup-hold",
        title: "Setup and hold",
        scaffold: "living",
      } as never),
    ).toMatchObject({
      isBlueprint: false,
      sequential: true,
    });
  });

  it("prioritizes exact path instruments over generic coach tabs", () => {
    expect(
      buildMissionOpenPolicy({ id: "sf.handshake", title: "Handshake" } as never).pathOpenKey,
    ).toBe("status.handshakeOpen");
    expect(
      buildMissionOpenPolicy({ id: "sf.mux21", title: "Mux" } as never).preferredCoachTab,
    ).toBe("mux");
  });
});
