import { describe, expect, it } from "vitest";
import { missionById } from "./missions";

describe("Stage 2 sequential stranger surface", () => {
  it("setup-live is Living Device capture before closed desk", () => {
    const live = missionById("sf.setup-live")!;
    expect(live.scaffold).toBe("living");
    expect(live.seed).toBe("setup-live");
  });

  it("setup-hold is closed-tool desk style", () => {
    const m = missionById("sf.setup-hold")!;
    expect(
      m.scaffold === "blueprint" ||
        m.kind === "static_cert" ||
        m.kind === "design_review" ||
        !!m.blueprint,
    ).toBe(true);
  });
});
