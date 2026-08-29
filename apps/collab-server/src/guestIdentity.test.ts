import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { SignedIdentityVerifier } from "./identity";
import { DurableGuestIdentityIssuer, FileGuestRefreshStore } from "./guestIdentity";

const SECRET = "guest-identity-test-secret-with-thirty-two-chars";
const directories: string[] = [];

afterEach(async () => {
  await Promise.all(
    directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe("durable guest identity refresh", () => {
  it("rotates an origin-bound opaque credential and rejects replay after restart", async () => {
    let now = 1_000;
    const directory = await mkdtemp(join(tmpdir(), "signal-foundry-guest-"));
    directories.push(directory);
    const path = join(directory, "guests.json");
    const identities = new SignedIdentityVerifier(SECRET, () => now);
    const issuer = new DurableGuestIdentityIssuer(
      identities,
      new FileGuestRefreshStore(path),
      () => now,
    );
    const first = await issuer.issueGuest("Ada", "https://studio.test");
    const initialIdentity = await identities.verify(first.credential);
    expect(initialIdentity).toMatchObject({
      userId: expect.stringMatching(/^guest-/),
      displayName: "Ada",
    });
    expect(await readFile(path, "utf8")).not.toContain(first.refreshCredential);

    now += 16 * 60 * 1_000;
    const restarted = new DurableGuestIdentityIssuer(
      identities,
      new FileGuestRefreshStore(path),
      () => now,
    );
    const second = await restarted.refreshGuest(first.refreshCredential, "https://studio.test");
    expect((await identities.verify(second.credential)).userId).toBe(initialIdentity.userId);
    await expect(
      restarted.refreshGuest(first.refreshCredential, "https://studio.test"),
    ).rejects.toMatchObject({ code: "credential_invalid" });
    await expect(
      restarted.refreshGuest(second.refreshCredential, "https://other.test"),
    ).rejects.toMatchObject({ code: "credential_invalid" });
    let current = second;
    for (let rotation = 0; rotation < 20; rotation += 1) {
      current = await restarted.refreshGuest(current.refreshCredential, "https://studio.test");
      expect(JSON.parse(await readFile(path, "utf8")).records).toHaveLength(1);
    }
    await restarted.forgetGuest(current.refreshCredential, "https://studio.test");
    expect(JSON.parse(await readFile(path, "utf8")).records).toHaveLength(0);
    await expect(
      restarted.refreshGuest(current.refreshCredential, "https://studio.test"),
    ).rejects.toMatchObject({ code: "credential_invalid" });
  });
});
