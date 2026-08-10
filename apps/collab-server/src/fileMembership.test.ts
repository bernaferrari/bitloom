import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { FileMembershipDirectory } from "./fileMembership";

const directories: string[] = [];

afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true })));
});

describe("FileMembershipDirectory", () => {
  it("retains membership revisions and invite revocation across restart", async () => {
    const directory = await mkdtemp(join(tmpdir(), "signal-foundry-membership-"));
    directories.push(directory);
    const path = join(directory, "memberships.json");
    const first = new FileMembershipDirectory(path);
    await first.setMembership("room-a", "owner-a", "owner");
    await first.setMembership("room-a", "user-b", "editor");
    await first.revokeMembership("room-a", "user-b", 42);
    await first.revokeInvite("invite-a");

    const afterRestart = new FileMembershipDirectory(path);
    expect(await afterRestart.getMembership("room-a", "user-b")).toMatchObject({
      role: "editor",
      revokedAt: 42,
      revision: 2,
    });
    expect(await afterRestart.isInviteRevoked("invite-a")).toBe(true);
  });

  it("rejects corrupt authorization state instead of granting access", async () => {
    const directory = await mkdtemp(join(tmpdir(), "signal-foundry-membership-"));
    directories.push(directory);
    const path = join(directory, "memberships.json");
    await writeFile(path, JSON.stringify({ version: 1, memberships: [{ role: "owner" }], revokedInviteIds: [] }));
    await expect(new FileMembershipDirectory(path).getMembership("room-a", "owner-a"))
      .rejects.toThrow("membership_store_invalid");
  });
});
