import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { RedisDocumentStore } from "./documentStore";
import { RedisMembershipDirectory } from "./redisMembership";
import { RedisGuestRefreshStore } from "./guestIdentity";

const redisUrl = process.env.COLLAB_REDIS_TEST_URL;

describe.skipIf(!redisUrl)("Redis shared storage", () => {
  it("atomically shares memberships and merges concurrent Yjs checkpoints", async () => {
    const suffix = randomUUID();
    const key = `signal-foundry:test:memberships:${suffix}`;
    const prefix = `signal-foundry:test:documents:${suffix}:`;
    const membershipsA = await RedisMembershipDirectory.connect({ url: redisUrl!, key });
    const membershipsB = await RedisMembershipDirectory.connect({ url: redisUrl!, key });
    const documentsA = await RedisDocumentStore.connect({ url: redisUrl!, keyPrefix: prefix });
    const documentsB = await RedisDocumentStore.connect({ url: redisUrl!, keyPrefix: prefix });
    try {
      await Promise.all([
        membershipsA.setMembership("room-a", "owner-a", "owner"),
        membershipsB.setMembership("room-a", "editor-b", "editor"),
      ]);
      expect(await membershipsA.listMemberships("room-a")).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ userId: "owner-a", role: "owner" }),
          expect.objectContaining({ userId: "editor-b", role: "editor" }),
        ]),
      );

      const first = new Y.Doc();
      first.getMap("circuit").set("from-a", true);
      const second = new Y.Doc();
      second.getMap("circuit").set("from-b", true);
      await Promise.all([
        documentsA.write("room-a", Y.encodeStateAsUpdate(first)),
        documentsB.write("room-a", Y.encodeStateAsUpdate(second)),
      ]);
      const restored = new Y.Doc();
      Y.applyUpdate(restored, (await documentsA.read("room-a"))!);
      expect(restored.getMap("circuit").toJSON()).toEqual({ "from-a": true, "from-b": true });
      first.destroy();
      second.destroy();
      restored.destroy();
    } finally {
      await Promise.all([
        membershipsA.close(),
        membershipsB.close(),
        documentsA.close(),
        documentsB.close(),
      ]);
    }
  }, 15_000);

  it("rotates guest recovery credentials atomically across instances", async () => {
    const key = `signal-foundry:test:guest:${randomUUID()}`;
    const first = await RedisGuestRefreshStore.connect({ url: redisUrl!, key });
    const second = await RedisGuestRefreshStore.connect({ url: redisUrl!, key });
    const base = {
      credentialHash: "old-hash",
      userId: "guest-1",
      displayName: "Student",
      origin: "http://localhost:5174",
      expiresAt: Date.now() + 60_000,
      status: "active" as const,
    };
    try {
      await first.create(base);
      const [left, right] = await Promise.all([
        first.rotate(
          "old-hash",
          base.origin,
          {
            credentialHash: "next-a",
            origin: base.origin,
            expiresAt: base.expiresAt,
            status: "active",
          },
          Date.now(),
        ),
        second.rotate(
          "old-hash",
          base.origin,
          {
            credentialHash: "next-b",
            origin: base.origin,
            expiresAt: base.expiresAt,
            status: "active",
          },
          Date.now(),
        ),
      ]);
      expect([left, right].filter(Boolean)).toHaveLength(1);
      const winner = await first.rotate(
        "old-hash",
        base.origin,
        {
          credentialHash: "never",
          origin: base.origin,
          expiresAt: base.expiresAt,
          status: "active",
        },
        Date.now(),
      );
      expect(winner).toBeNull();
    } finally {
      await Promise.all([first.close(), second.close()]);
    }
  }, 15_000);
});
