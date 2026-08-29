import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { FileMembershipDirectory } from "./fileMembership";
import { RoomAccessService } from "./membership";

const SECRET = "test-secret-with-at-least-thirty-two-characters";
const directories: string[] = [];

afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true })));
});

async function directoryPath() {
  const directory = await mkdtemp(join(tmpdir(), "signal-foundry-membership-"));
  directories.push(directory);
  return join(directory, "memberships.json");
}

describe("FileMembershipDirectory", () => {
  it("persists room initialization reservation atomically", async () => {
    const path = await directoryPath();
    const first = new FileMembershipDirectory(path);
    expect(await first.createRoom("room-new", "owner-a", "init-a")).toMatchObject({
      role: "owner",
    });
    expect(await first.createRoom("room-new", "owner-b", "init-b")).toBeNull();
    expect(await first.markRoomInitialized("room-new", "init-b")).toBe(false);
    expect(await first.markRoomInitialized("room-new", "init-a")).toBe(true);

    const restarted = new FileMembershipDirectory(path);
    expect(await restarted.getRoom("room-new")).toEqual({
      roomId: "room-new",
      initializationId: "init-a",
      initialized: true,
    });
    expect(await restarted.getMembership("room-new", "owner-a")).toMatchObject({ role: "owner" });
  });

  it("retains membership revisions and room-bound invite revocation across restart", async () => {
    const path = await directoryPath();
    const first = new FileMembershipDirectory(path);
    await first.setMembership("room-a", "owner-a", "owner");
    await first.setMembership("room-a", "user-b", "editor");
    await first.revokeMembership("room-a", "user-b", 42);
    const access = new RoomAccessService(first, SECRET, () => 1_000);
    const invite = await access.issueInvite("room-a", "owner-a", "viewer", 1_000);
    await access.revokeInvite("room-a", "owner-a", invite.claims.inviteId);

    const afterRestart = new FileMembershipDirectory(path);
    expect(await afterRestart.getMembership("room-a", "user-b")).toMatchObject({
      role: "editor",
      revokedAt: 42,
      revision: 2,
    });
    await expect(
      new RoomAccessService(afterRestart, SECRET, () => 1_100).acceptInvite(invite.token, "user-c"),
    ).rejects.toThrow("invite_revoked");
  });

  it("does not burn an invite when the atomic membership commit fails", async () => {
    const path = await directoryPath();
    let failCommit = false;
    const directory = new FileMembershipDirectory(path, {
      beforeCommit() {
        if (failCommit) throw new Error("injected_commit_failure");
      },
    });
    await directory.setMembership("room-a", "owner-a", "owner");
    const access = new RoomAccessService(directory, SECRET, () => 2_000);
    const invite = await access.issueInvite("room-a", "owner-a", "editor", 1_000);
    failCommit = true;
    await expect(access.acceptInvite(invite.token, "user-b")).rejects.toThrow(
      "injected_commit_failure",
    );
    failCommit = false;
    await expect(access.acceptInvite(invite.token, "user-b")).resolves.toMatchObject({
      role: "editor",
    });
  });

  it("allows only one concurrent invite acceptance", async () => {
    const path = await directoryPath();
    const directory = new FileMembershipDirectory(path);
    await directory.setMembership("room-a", "owner-a", "owner");
    const access = new RoomAccessService(directory, SECRET, () => 3_000);
    const invite = await access.issueInvite("room-a", "owner-a", "editor", 1_000);
    const results = await Promise.allSettled([
      access.acceptInvite(invite.token, "user-b"),
      access.acceptInvite(invite.token, "user-c"),
    ]);
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((result) => result.status === "rejected")).toHaveLength(1);
  });

  it("rejects corrupt authorization state and migrates legacy revoked invite IDs fail-closed", async () => {
    const path = await directoryPath();
    await writeFile(
      path,
      JSON.stringify({ version: 1, memberships: [{ role: "owner" }], revokedInviteIds: [] }),
    );
    await expect(
      new FileMembershipDirectory(path).getMembership("room-a", "owner-a"),
    ).rejects.toThrow("membership_store_invalid");
  });
});
