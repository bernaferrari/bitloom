import { describe, expect, it } from "vitest";
import { capabilitiesForRole, canMutateDocument } from "./protocol";

describe("collaboration role capabilities", () => {
  it("limits viewers to reading while owners can manage a room", () => {
    expect(capabilitiesForRole("viewer")).toEqual(["document:read"]);
    expect(capabilitiesForRole("editor")).toEqual(["document:read", "document:write"]);
    expect(capabilitiesForRole("owner")).toContain("room:manage");
    expect(canMutateDocument("viewer")).toBe(false);
    expect(canMutateDocument("editor")).toBe(true);
  });
});
