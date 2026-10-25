import { describe, expect, it } from "vitest";
import { CollaborationAuthError } from "./errors";
import {
  MAX_INVITE_TTL_MS,
  MAX_SESSION_TTL_MS,
  MemoryMembershipDirectory,
  RoomAccessService,
} from "./membership";

const SECRET = "test-secret-with-at-least-thirty-two-characters";

async function expectCode(
  promise: Promise<unknown>,
  code: CollaborationAuthError["code"],
): Promise<void> {
  await expect(promise).rejects.toMatchObject({ code });
}

describe("RoomAccessService", () => {
  it("atomically creates a server-named room with one owner initializer", async () => {
    const directory = new MemoryMembershipDirectory();
    const access = new RoomAccessService(directory, SECRET);
    const room = await access.createRoom("owner-a");
    expect(room.roomId).toMatch(/^room-/);
    expect(room.membership).toMatchObject({ userId: "owner-a", role: "owner" });
    expect(await directory.getRoom(room.roomId)).toEqual({
      roomId: room.roomId,
      initializationId: room.initializationId,
      initialized: false,
      createdAt: expect.any(Number),
    });
    expect(await access.pendingInitializationForOwner(room.roomId, "owner-a")).toBe(
      room.initializationId,
    );
    await directory.markRoomInitialized(room.roomId, room.initializationId);
    expect(await access.pendingInitializationForOwner(room.roomId, "owner-a")).toBeUndefined();
  });

  it("accepts a short-lived invite only for an independently authenticated user", async () => {
    let now = 1_000;
    const directory = new MemoryMembershipDirectory();
    await directory.setMembership("room-a", "owner-a", "owner");
    const access = new RoomAccessService(directory, SECRET, () => now);
    const invite = await access.issueInvite("room-a", "owner-a", "editor", 500);

    const membership = await access.acceptInvite(invite.token, "user-b");
    expect(membership).toMatchObject({ roomId: "room-a", userId: "user-b", role: "editor" });

    const credential = await access.issueSessionCredential("room-a", "user-b", 100);
    expect(await access.authenticate(credential, "room-a")).toMatchObject({
      roomId: "room-a",
      userId: "user-b",
      role: "editor",
    });
    await expectCode(access.acceptInvite(invite.token, "user-c"), "invite_revoked");
    now = 1_100;
    await expectCode(access.authenticate(credential, "room-a"), "credential_expired");
  });

  it("rejects expired and explicitly revoked invites", async () => {
    let now = 5_000;
    const directory = new MemoryMembershipDirectory();
    await directory.setMembership("room-a", "owner-a", "owner");
    const access = new RoomAccessService(directory, SECRET, () => now);
    const expired = await access.issueInvite("room-a", "owner-a", "viewer", 10);
    now += 10;
    await expectCode(access.acceptInvite(expired.token, "user-b"), "invite_expired");

    now = 6_000;
    const revoked = await access.issueInvite("room-a", "owner-a", "viewer", 100);
    await directory.revokeInvite("room-a", revoked.claims.inviteId);
    await expectCode(access.acceptInvite(revoked.token, "user-b"), "invite_revoked");
  });

  it("bounds invite and session credential lifetimes", async () => {
    const directory = new MemoryMembershipDirectory();
    await directory.setMembership("room-a", "owner-a", "owner");
    const access = new RoomAccessService(directory, SECRET, () => 5_000);
    await expectCode(
      access.issueInvite("room-a", "owner-a", "viewer", MAX_INVITE_TTL_MS + 1),
      "credential_invalid",
    );
    await expectCode(
      access.issueSessionCredential("room-a", "owner-a", MAX_SESSION_TTL_MS + 1),
      "credential_invalid",
    );
  });

  it("rechecks current membership instead of trusting token role or connection context", async () => {
    const directory = new MemoryMembershipDirectory();
    await directory.setMembership("room-a", "user-a", "editor");
    const access = new RoomAccessService(directory, SECRET, () => 10_000);
    const credential = await access.issueSessionCredential("room-a", "user-a", 1_000);
    const session = await access.authenticate(credential, "room-a");
    expect(await access.canWrite(session)).toBe(true);

    await directory.setMembership("room-a", "user-a", "viewer");
    expect(await access.canWrite(session)).toBe(false);

    await directory.revokeMembership("room-a", "user-a", 10_001);
    await expectCode(access.reauthorize(session), "membership_revoked");
  });

  it("rejects cross-room credentials and invites whose owner lost authority", async () => {
    const directory = new MemoryMembershipDirectory();
    await directory.setMembership("room-a", "owner-a", "owner");
    const access = new RoomAccessService(directory, SECRET, () => 20_000);
    const credential = await access.issueSessionCredential("room-a", "owner-a", 1_000);
    await expectCode(access.authenticate(credential, "room-b"), "room_mismatch");

    const invite = await access.issueInvite("room-a", "owner-a", "editor", 1_000);
    await directory.setMembership("room-a", "owner-a", "viewer");
    await expectCode(access.acceptInvite(invite.token, "user-b"), "permission_denied");
  });

  it("does not revoke the room's last owner", async () => {
    const directory = new MemoryMembershipDirectory();
    await directory.setMembership("room-a", "owner-a", "owner");
    const access = new RoomAccessService(directory, SECRET, () => 20_000);
    await expectCode(access.revokeMember("room-a", "owner-a", "owner-a"), "permission_denied");
    expect(await directory.getMembership("room-a", "owner-a")).toMatchObject({ revokedAt: null });
  });

  it("lets members leave while preserving at least one owner", async () => {
    const directory = new MemoryMembershipDirectory();
    await directory.setMembership("room-a", "owner-a", "owner");
    await directory.setMembership("room-a", "editor-a", "editor");
    const access = new RoomAccessService(directory, SECRET, () => 20_000);
    await access.leaveRoom("room-a", "editor-a");
    await expectCode(access.getMembership("room-a", "editor-a"), "membership_revoked");
    await expectCode(access.leaveRoom("room-a", "owner-a"), "permission_denied");
    await directory.setMembership("room-a", "owner-b", "owner");
    await access.leaveRoom("room-a", "owner-a");
    await expectCode(access.getMembership("room-a", "owner-a"), "membership_revoked");
  });

  it("does not let an owner revoke another room's invite", async () => {
    const directory = new MemoryMembershipDirectory();
    await directory.setMembership("room-a", "owner-a", "owner");
    await directory.setMembership("room-b", "owner-b", "owner");
    const access = new RoomAccessService(directory, SECRET, () => 20_000);
    const invite = await access.issueInvite("room-b", "owner-b", "viewer", 1_000);
    await expectCode(
      access.revokeInvite("room-a", "owner-a", invite.claims.inviteId),
      "permission_denied",
    );
    await expect(access.acceptInvite(invite.token, "user-b")).resolves.toMatchObject({
      roomId: "room-b",
      role: "viewer",
    });
  });
});

describe("classroom invite links", () => {
  it("admits multiple named users, preserves stronger roles, and stops after revocation", async () => {
    const directory = new MemoryMembershipDirectory(), access = new RoomAccessService(directory, SECRET);
    const room = await access.createRoom("teacher");
    const link = await access.issueInvite(room.roomId, "teacher", "viewer", 60_000, { reusable: true });
    expect(await access.acceptInvite(link.token, "learner-a")).toMatchObject({ role: "viewer" });
    expect(await access.acceptInvite(link.token, "learner-b")).toMatchObject({ role: "viewer" });
    expect(await access.acceptInvite(link.token, "teacher")).toMatchObject({ role: "owner" });
    await directory.setMembership(room.roomId, "learner-a", "editor");
    expect(await access.acceptInvite(link.token, "learner-a")).toMatchObject({ role: "editor" });
    await access.revokeInvite(room.roomId, "teacher", link.claims.inviteId);
    await expectCode(access.acceptInvite(link.token, "learner-c"), "invite_revoked");
  });
});
