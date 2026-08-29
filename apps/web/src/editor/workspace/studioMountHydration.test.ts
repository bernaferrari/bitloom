import { describe, expect, it } from "vitest";
import { blankOrFreePlayStatus, resolveMissionSeed } from "./studioMountHydration";

describe("studio mount hydration helpers", () => {
  it("maps blank vs free-play status keys", () => {
    expect(blankOrFreePlayStatus("blank", "blank canvas", "free play")).toBe("blank canvas");
    expect(blankOrFreePlayStatus("free", "blank canvas", "free play")).toBe("free play");
  });

  it("prefers a mission-id seed over the capsule default", () => {
    expect(
      resolveMissionSeed({ id: "sf.and", seed: "fallback" }, (id) =>
        id === "sf.and" ? "taught" : undefined,
      ),
    ).toBe("taught");
    expect(resolveMissionSeed({ id: "sf.or", seed: "capsule" }, () => undefined)).toBe("capsule");
  });
});
