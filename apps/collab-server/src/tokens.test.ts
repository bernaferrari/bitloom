import { describe, expect, it } from "vitest";
import { COLLABORATION_PROTOCOL_VERSION } from "@signal-foundry/collab";
import { createSignedToken, verifySessionCredential } from "./tokens";

const SECRET = "test-secret-with-at-least-thirty-two-characters";

describe("signed collaboration credentials", () => {
  it("rejects tampering and malformed claims", () => {
    const token = createSignedToken(
      {
        kind: "room-session",
        version: COLLABORATION_PROTOCOL_VERSION,
        credentialId: "credential-a",
        roomId: "room-a",
        userId: "user-a",
        displayName: "Ada",
        issuedAt: 100,
        expiresAt: 200,
      },
      SECRET,
    );
    expect(verifySessionCredential(token, SECRET, 150).userId).toBe("user-a");
    expect(() => verifySessionCredential(`${token}x`, SECRET, 150)).toThrow("credential_invalid");

    const malformed = createSignedToken(
      {
        kind: "room-session",
        version: COLLABORATION_PROTOCOL_VERSION,
        credentialId: "credential-a",
        roomId: "room-a",
        userId: "user-a",
        displayName: "Ada",
        issuedAt: 200,
        expiresAt: 100,
      },
      SECRET,
    );
    expect(() => verifySessionCredential(malformed, SECRET, 150)).toThrow("credential_invalid");
  });

  it("rejects credentials issued beyond the allowed clock skew", () => {
    const token = createSignedToken(
      {
        kind: "room-session",
        version: COLLABORATION_PROTOCOL_VERSION,
        credentialId: "credential-a",
        roomId: "room-a",
        userId: "user-a",
        displayName: "Ada",
        issuedAt: 40_001,
        expiresAt: 50_000,
      },
      SECRET,
    );
    expect(() => verifySessionCredential(token, SECRET, 10_000)).toThrow("credential_invalid");
  });
});
