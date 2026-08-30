import { describe, expect, it } from "vitest";
import { readServerEnvironment } from "./config";

const BASE = {
  COLLAB_SECRET: "room-secret-with-at-least-thirty-two-characters",
  COLLAB_IDENTITY_SECRET: "identity-secret-with-at-least-thirty-two-characters",
};

describe("collaboration server configuration", () => {
  it("enables shared Redis mode only when explicitly configured", () => {
    expect(readServerEnvironment(BASE).redisUrl).toBeNull();
    expect(
      readServerEnvironment({ ...BASE, COLLAB_REDIS_URL: " redis://redis.internal:6379 " })
        .redisUrl,
    ).toBe("redis://redis.internal:6379");
  });

  it("does not trust forwarded client addresses unless explicitly enabled", () => {
    expect(readServerEnvironment(BASE).trustProxy).toBe(false);
    expect(readServerEnvironment({ ...BASE, COLLAB_TRUST_PROXY: "true" }).trustProxy).toBe(true);
  });

  it("rejects incomplete bootstrap room configuration", () => {
    expect(() => readServerEnvironment({ ...BASE, COLLAB_BOOTSTRAP_ROOM_ID: "room-a" })).toThrow(
      "bootstrap room and owner must be configured together",
    );
  });

  it("requires a complete OIDC boundary and keeps guest mode separate", () => {
    expect(() =>
      readServerEnvironment({ ...BASE, COLLAB_OIDC_ISSUER: "https://issuer.example" }),
    ).toThrow("OIDC issuer, audience, and JWKS URL must be configured together");
    expect(() =>
      readServerEnvironment({
        ...BASE,
        COLLAB_ALLOW_GUEST_IDENTITY: "true",
        COLLAB_OIDC_ISSUER: "https://issuer.example",
        COLLAB_OIDC_AUDIENCE: "signal-foundry",
        COLLAB_OIDC_JWKS_URL: "https://issuer.example/jwks.json",
      }),
    ).toThrow("guest identity and OIDC cannot be enabled together");
  });

  it("defaults to noop auth mode and rejects unknown mode names", () => {
    expect(readServerEnvironment(BASE).authMode).toBe("noop");
    expect(() => readServerEnvironment({ ...BASE, COLLAB_AUTH_MODE: "saml" })).toThrow(
      'COLLAB_AUTH_MODE must be "noop" or "oidc"',
    );
  });

  it("requires the complete OIDC trio for oidc auth mode and rejects guest bootstrap", () => {
    const OIDC = {
      COLLAB_OIDC_ISSUER: "https://issuer.example",
      COLLAB_OIDC_AUDIENCE: "signal-foundry",
      COLLAB_OIDC_JWKS_URL: "https://issuer.example/jwks.json",
    };
    expect(() => readServerEnvironment({ ...BASE, COLLAB_AUTH_MODE: "oidc" })).toThrow(
      "OIDC auth mode requires issuer, audience, and JWKS URL",
    );
    expect(readServerEnvironment({ ...BASE, ...OIDC, COLLAB_AUTH_MODE: "oidc " }).authMode).toBe(
      "oidc",
    );
    expect(readServerEnvironment({ ...BASE, ...OIDC, COLLAB_AUTH_MODE: "oidc" }).authMode).toBe(
      "oidc",
    );
    expect(() =>
      readServerEnvironment({
        ...BASE,
        ...OIDC,
        COLLAB_AUTH_MODE: "oidc",
        COLLAB_ALLOW_GUEST_IDENTITY: "true",
      }),
    ).toThrow("guest identity and OIDC cannot be enabled together");
  });
});
