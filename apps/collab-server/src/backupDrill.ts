/**
 * File-store backup and restore drill (see docs/release-evidence/collab-ops-runbook.md).
 *
 * Programmatic use: `runBackupDrill()` performs the tmpdir drill (write →
 * reopen → verify) and resolves the verdict object; it never touches argv or
 * stdout. CLI use keeps the previous behavior:
 *
 *   tsx src/backupDrill.ts [--out <artifact.json>]
 *
 * `--out` (or `--out=<path>`) additionally writes the JSON verdict to a file so
 * CI or a host operator can archive it as release evidence; the verdict JSON on
 * stdout is unchanged and the artifact path is logged after it. Via the root
 * script: pnpm collab:backup:drill -- --out <path>.
 */
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import * as Y from "yjs";
import { FileDocumentStore } from "./documentStore.js";
import { FileMembershipDirectory } from "./fileMembership.js";
import { FileGuestRefreshStore } from "./guestIdentity.js";

export type BackupDrillVerdict = {
  schema: "collaboration-backup-drill-v1";
  roomId: string;
  restored: {
    components: number;
    wires: number;
    editorRole: string | undefined;
  };
  revokedGuestCannotRotate: boolean;
  status: "pass";
};

function parseOutArgument(argv: readonly string[]): string | null {
  const flagIndex = argv.indexOf("--out");
  if (flagIndex !== -1) {
    const value = argv[flagIndex + 1];
    if (!value || value.startsWith("--")) {
      throw new Error("usage: backupDrill.ts [--out <artifact.json>]");
    }
    return value;
  }
  const inline = argv.find((argument) => argument.startsWith("--out="));
  if (inline === undefined) return null;
  const value = inline.slice("--out=".length);
  if (!value) throw new Error("usage: backupDrill.ts [--out <artifact.json>]");
  return value;
}

/**
 * Run the full backup/restore drill in a fresh tmpdir and resolve the verdict.
 * Throws if any stage fails, so callers (tests, CI) can gate on success.
 */
export async function runBackupDrill(
  options: { artifactPath?: string | null } = {},
): Promise<BackupDrillVerdict> {
  const root = await mkdtemp(join(tmpdir(), "signal-foundry-collab-drill-"));
  const artifactPath = options.artifactPath ?? null;
  const roomId = `room-${randomUUID()}`;
  const ownerId = "owner-drill";
  const guestHash = "guest-refresh-hash";
  const now = Date.now();
  try {
    const membership = new FileMembershipDirectory(join(root, "memberships.json"));
    const documents = new FileDocumentStore(join(root, "documents"));
    const guests = new FileGuestRefreshStore(join(root, "guest-identities.json"));
    await membership.createRoom(roomId, ownerId, "init-drill");
    await membership.registerInvite({
      version: 1,
      inviteId: "invite-drill",
      roomId,
      invitedByUserId: ownerId,
      role: "editor",
      issuedAt: now,
      expiresAt: now + 60_000,
    });
    const invite = await membership.consumeInviteAndSetMembership(
      {
        version: 1,
        inviteId: "invite-drill",
        roomId,
        invitedByUserId: ownerId,
        role: "editor",
        issuedAt: now,
        expiresAt: now + 60_000,
      },
      "editor-drill",
    );
    if (!invite) throw new Error("invite was not consumed");
    const document = new Y.Doc();
    document.getMap("circuit").set("component-count", 2);
    document.getMap("circuit").set("wire-count", 1);
    await documents.write(roomId, Y.encodeStateAsUpdate(document));
    await guests.create({
      credentialHash: guestHash,
      userId: "guest-drill",
      displayName: "Drill Guest",
      origin: "http://localhost:5174",
      expiresAt: now + 60_000,
      status: "active",
    });
    document.destroy();

    // Re-open all stores as a new process would, then prove durable state survived.
    const restoredMembership = new FileMembershipDirectory(join(root, "memberships.json"));
    const restoredDocuments = new FileDocumentStore(join(root, "documents"));
    const restoredGuests = new FileGuestRefreshStore(join(root, "guest-identities.json"));
    const restored = new Y.Doc();
    const update = await restoredDocuments.read(roomId);
    if (!update) throw new Error("document checkpoint missing");
    Y.applyUpdate(restored, update);
    const circuit = restored.getMap("circuit").toJSON();
    if (circuit["component-count"] !== 2 || circuit["wire-count"] !== 1)
      throw new Error("document restore mismatch");
    const editor = await restoredMembership.getMembership(roomId, "editor-drill");
    if (editor?.role !== "editor") throw new Error("membership restore mismatch");
    if (!(await restoredGuests.revoke(guestHash, "http://localhost:5174", now)))
      throw new Error("guest revoke failed");
    if (
      (await restoredGuests.rotate(
        guestHash,
        "http://localhost:5174",
        {
          credentialHash: "should-not-rotate",
          origin: "http://localhost:5174",
          expiresAt: now + 60_000,
          status: "active",
        },
        now,
      )) !== null
    )
      throw new Error("revoked guest credential remained reusable");
    restored.destroy();
    const verdict: BackupDrillVerdict = {
      schema: "collaboration-backup-drill-v1",
      roomId,
      restored: {
        components: circuit["component-count"],
        wires: circuit["wire-count"],
        editorRole: editor?.role,
      },
      revokedGuestCannotRotate: true,
      status: "pass",
    };
    if (artifactPath) {
      const target = resolve(artifactPath);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, `${JSON.stringify(verdict, null, 2)}\n`, "utf8");
    }
    return verdict;
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) {
  if (process.argv.slice(2).includes("--gate")) {
    // Behavioral gate for CI (npm run drill:gate): the drill IS the check.
    // Any stage failure throws below, which must surface as exit code 1.
    try {
      const verdict = await runBackupDrill();
      console.log(`collab backup drill gate: ${verdict.status}`);
    } catch (error) {
      console.error("collab backup drill gate: FAIL", error);
      process.exitCode = 1;
    }
  } else {
    const artifactPath = parseOutArgument(process.argv.slice(2));
    const verdict = await runBackupDrill({ artifactPath });
    console.log(JSON.stringify(verdict, null, 2));
    if (artifactPath)
      console.log(`collab backup drill: artifact written to ${resolve(artifactPath)}`);
  }
}
