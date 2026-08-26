import { describe, expect, it } from "vitest";
import {
  canCreateInvites,
  isConnectedMode,
  isErrorMode,
  isGuestIdentity,
  presenceCountLabel,
} from "./collaborationRoomViewModel";

describe("collaboration room view leftovers", () => {
  it("keeps invite/guest/mode gates and presence count", () => {
    expect(canCreateInvites("owner", "connected")).toBe(true);
    expect(canCreateInvites("editor", "connected")).toBe(false);
    expect(isGuestIdentity("guest")).toBe(true);
    expect(isConnectedMode("connected")).toBe(true);
    expect(isErrorMode("error")).toBe(true);
    expect(presenceCountLabel("{count} peers", 3)).toBe("3 peers");
  });
});
