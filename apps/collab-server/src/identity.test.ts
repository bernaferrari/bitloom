import { describe, expect, it } from "vitest";
import { SignedIdentityVerifier } from "./identity";

const SECRET = "identity-secret-with-at-least-thirty-two-chars";

describe("SignedIdentityVerifier", () => {
  it("normalizes issued identity and rejects control characters", async () => {
    const identities = new SignedIdentityVerifier(SECRET, () => 1_000);
    const token = identities.issue("user-a", "  Ada  ");
    await expect(identities.verify(token)).resolves.toEqual({
      userId: "user-a",
      displayName: "Ada",
    });
    expect(() => identities.issue("user\0a", "Ada")).toThrow("credential_invalid");
    expect(() => identities.issue("user-a", "Ada\nOwner")).toThrow("credential_invalid");
  });
});
