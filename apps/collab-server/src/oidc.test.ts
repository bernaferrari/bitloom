import { createServer, type Server } from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { OidcIdentityVerifier } from "./oidc";

const servers: Server[] = [];

afterEach(async () => {
  await Promise.all(
    servers
      .splice(0)
      .map((server) => new Promise<void>((resolve) => server.close(() => resolve()))),
  );
});

describe("OidcIdentityVerifier", () => {
  it("verifies a signed issuer/audience-bound identity and normalizes claims", async () => {
    const { publicKey, privateKey } = await generateKeyPair("RS256");
    const jwk = { ...(await exportJWK(publicKey)), kid: "test-key" };
    const server = createServer((request, response) => {
      if (request.url !== "/jwks.json") {
        response.writeHead(404).end();
        return;
      }
      const body = JSON.stringify({ keys: [jwk] });
      response.writeHead(200, {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(body),
      });
      response.end(body);
    });
    servers.push(server);
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("server did not bind");
    const issuer = `http://127.0.0.1:${address.port}`;
    const token = await new SignJWT({ name: "  Ada Lovelace  " })
      .setProtectedHeader({ alg: "RS256", kid: "test-key" })
      .setIssuer(issuer)
      .setAudience("signal-foundry")
      .setSubject("ada-1")
      .setIssuedAt()
      .setExpirationTime("5m")
      .sign(privateKey);
    const verifier = new OidcIdentityVerifier({
      issuer,
      audience: "signal-foundry",
      jwksUrl: `${issuer}/jwks.json`,
    });
    await expect(verifier.verify(token)).resolves.toEqual({
      userId: "ada-1",
      displayName: "Ada Lovelace",
    });
    const [header, payload, signature] = token.split(".");
    const invalidSignature = `${signature![0] === "A" ? "B" : "A"}${signature!.slice(1)}`;
    await expect(verifier.verify(`${header}.${payload}.${invalidSignature}`)).rejects.toThrow(
      "credential_invalid",
    );
  });

  it("rejects non-TLS remote endpoints", () => {
    expect(
      () =>
        new OidcIdentityVerifier({
          issuer: "http://issuer.example",
          audience: "signal-foundry",
          jwksUrl: "http://issuer.example/jwks.json",
        }),
    ).toThrow("OIDC issuer must use https");
  });
});
