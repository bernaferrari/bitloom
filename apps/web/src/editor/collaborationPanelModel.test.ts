import { describe, expect, it } from "vitest";
import {
  collaborationDefaultServerUrl,
  collaborationHasRoom,
  collaborationIdentityLabel,
  collaborationPresenceCount,
  collaborationRoleLabel,
  collaborationStateLabel,
} from "./collaborationPanelModel";

describe("collaboration panel model", () => {
  it("labels state, role, identity, and presence", () => {
    expect(collaborationStateLabel("local", "en")).toMatch(/Local/i);
    expect(collaborationRoleLabel("owner", "en")).toMatch(/Owner/i);
    expect(collaborationDefaultServerUrl()).toBe("http://localhost:1234");
    expect(collaborationDefaultServerUrl("https://ex")).toBe("https://ex");
    expect(collaborationPresenceCount(2)).toBe(3);
    expect(collaborationHasRoom(null)).toBe(false);
    expect(collaborationHasRoom("r1")).toBe(true);
    expect(collaborationIdentityLabel("guest", "en")).toMatch(/Guest/i);
  });
});
