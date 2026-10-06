import { describe, expect, it } from "vitest";
import { collaborationMutationAllowed } from "./studioCollaborationController";

describe("Studio collaboration mutation policy", () => {
  it("keeps local and authorized offline editing available", () => {
    expect(collaborationMutationAllowed(null, null, "local", false)).toBe(true);
    expect(collaborationMutationAllowed("room-a", "editor", "reconnecting", false, true)).toBe(
      true,
    );
    expect(collaborationMutationAllowed("room-a", "owner", "error", false, true)).toBe(false);
  });

  it("never lets a last-authorized viewer mutate while disconnected or errored", () => {
    expect(collaborationMutationAllowed(null, "viewer", "local", false)).toBe(false);
    expect(collaborationMutationAllowed(null, "editor", "local", false)).toBe(true);
    expect(collaborationMutationAllowed("room-a", "viewer", "connected", true)).toBe(false);
    expect(collaborationMutationAllowed("room-a", "viewer", "reconnecting", false)).toBe(false);
    expect(collaborationMutationAllowed("room-a", "viewer", "error", false)).toBe(false);
  });
});
