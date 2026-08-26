import { describe, expect, it } from "vitest";
import { planPrimaryNext } from "./studioPrimaryNext";

describe("studio primary-next leftover", () => {
  it("opens the quest rail for predict and build verbs", () => {
    expect(planPrimaryNext("open_quest")).toBe("open-rail");
    expect(planPrimaryNext("focus_predict")).toBe("open-rail");
    expect(planPrimaryNext("arm_build")).toBe("open-rail");
  });

  it("runs the structure check or advances", () => {
    expect(planPrimaryNext("run_check")).toBe("run-check");
    expect(planPrimaryNext("advance")).toBe("advance");
    expect(planPrimaryNext("unknown")).toBe("noop");
  });
});
