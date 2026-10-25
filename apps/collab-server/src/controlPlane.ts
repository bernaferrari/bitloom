import type { IncomingMessage, ServerResponse } from "node:http";
import type { CollaborationRole } from "@signal-foundry/collab";
import type { CollaborationAuthMode } from "./config.js";
import type { IdentityVerifier } from "./identity.js";
import type { GuestCredentialPair, GuestIdentityIssuer } from "./guestIdentity.js";
import type { RoomAccessService } from "./membership.js";
import { FixedWindowRateLimiter, rateLimitIdentity } from "./rateLimit.js";
import type { SlidingWindowRateLimiter } from "./rateLimit.js";
import { CollaborationAuthError } from "./errors.js";
import type { RedisHealthSnapshot } from "./redisHealth.js";

export type ControlPlaneHandler = (
  request: IncomingMessage,
  response: ServerResponse,
) => Promise<boolean>;

export type ControlPlaneOptions = {
  identities: IdentityVerifier;
  guestIdentities?: GuestIdentityIssuer;
  access: RoomAccessService;
  allowedOrigins: readonly string[];
  maxBodyBytes?: number;
  maxGuestIdentitiesPerMinute?: number;
  trustProxy?: boolean;
  verifiedPrincipalLimiter?: SlidingWindowRateLimiter;
  sessionTtlMs?: number;
  readiness?: () => Readonly<{
    ready: boolean;
    storage: "file" | "redis";
    oidc: boolean;
    authMode: CollaborationAuthMode;
    redis?: RedisHealthSnapshot;
  }>;
};

const ROOM_ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;

function sendJson(response: ServerResponse, status: number, value: unknown, origin?: string): void {
  const body = JSON.stringify(value);
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    ...(origin ? { "Access-Control-Allow-Origin": origin, Vary: "Origin" } : {}),
  });
  response.end(body);
}

function rejectRequest(response: ServerResponse, status: number, origin?: string): void {
  sendJson(response, status, { error: "request_rejected" }, origin);
}

function sendGuestCredential(
  response: ServerResponse,
  status: number,
  guest: GuestCredentialPair,
  origin: string,
): void {
  sendJson(
    response,
    status,
    {
      credential: guest.credential,
      displayName: guest.identity.displayName,
      expiresAt: guest.expiresAt,
      refreshCredential: guest.refreshCredential,
      refreshExpiresAt: guest.refreshExpiresAt,
    },
    origin,
  );
}

async function readJsonBody(
  request: IncomingMessage,
  maxBodyBytes: number,
): Promise<Record<string, unknown>> {
  if (request.headers["content-type"]?.split(";", 1)[0]?.trim() !== "application/json") {
    throw new Error("invalid_content_type");
  }
  const declared = Number(request.headers["content-length"]);
  if (!Number.isSafeInteger(declared) || declared < 2 || declared > maxBodyBytes) {
    throw new Error("invalid_content_length");
  }
  const chunks: Buffer[] = [];
  let received = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    received += buffer.length;
    if (received > maxBodyBytes || received > declared) throw new Error("body_too_large");
    chunks.push(buffer);
  }
  if (received !== declared) throw new Error("content_length_mismatch");
  const value: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("invalid_json");
  }
  return value as Record<string, unknown>;
}

function bearerCredential(request: IncomingMessage): string | null {
  const authorization = request.headers.authorization;
  const match =
    typeof authorization === "string"
      ? /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(authorization)
      : null;
  return match?.[1] ?? null;
}

export function createControlPlaneHandler(options: ControlPlaneOptions): ControlPlaneHandler {
  const allowedOrigins = new Set(options.allowedOrigins);
  const maxBodyBytes = options.maxBodyBytes ?? 16 * 1024;
  const guestLimiter = new FixedWindowRateLimiter(
    options.maxGuestIdentitiesPerMinute ?? 10,
    60_000,
  );
  const sessionTtlMs = options.sessionTtlMs ?? 15 * 60 * 1_000;

  return async (request, response) => {
    const url = new URL(request.url ?? "/", "http://collaboration.invalid");
    if (url.pathname === "/healthz" || url.pathname === "/readyz") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { Allow: "GET, HEAD", "Cache-Control": "no-store" });
        response.end();
        return true;
      }
      const status = options.readiness?.() ?? {
        ready: true,
        storage: "file" as const,
        oidc: false,
        authMode: "noop" as const,
        redis: { configured: false, ready: true, consecutiveFailures: 0, consecutiveSuccesses: 0 },
      };
      const ready = url.pathname === "/healthz" || status.ready;
      sendJson(response, ready ? 200 : 503, {
        status: ready ? "ok" : "not_ready",
        service: "signal-foundry-collaboration",
        ...status,
      });
      return true;
    }
    if (!url.pathname.startsWith("/v1/")) return false;
    const origin = request.headers.origin;
    const acceptedOrigin =
      typeof origin === "string" && allowedOrigins.has(origin) ? origin : undefined;
    if (origin !== undefined && !acceptedOrigin) {
      rejectRequest(response, 403);
      return true;
    }
    if (request.method === "OPTIONS") {
      if (!acceptedOrigin) {
        rejectRequest(response, 403);
      } else {
        response.writeHead(204, {
          "Access-Control-Allow-Origin": acceptedOrigin,
          "Access-Control-Allow-Headers": "authorization, content-type",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Max-Age": "600",
          Vary: "Origin",
        });
        response.end();
      }
      return true;
    }
    if (request.method !== "POST") {
      rejectRequest(response, 405, acceptedOrigin);
      return true;
    }

    try {
      if (url.pathname === "/v1/identity/guest") {
        if (!options.guestIdentities || !acceptedOrigin) throw new Error("guest_identity_disabled");
        try {
          guestLimiter.consume(
            rateLimitIdentity(request, { trustProxy: options.trustProxy ?? false }),
          );
        } catch {
          throw new Error("guest_rate_limited");
        }
        const body = await readJsonBody(request, Math.min(maxBodyBytes, 1_024));
        if (typeof body.displayName !== "string") throw new Error("invalid_identity");
        const guest = await options.guestIdentities.issueGuest(body.displayName, acceptedOrigin);
        sendGuestCredential(response, 201, guest, acceptedOrigin);
        return true;
      }
      if (url.pathname === "/v1/identity/guest/refresh") {
        if (!options.guestIdentities || !acceptedOrigin) throw new Error("guest_identity_disabled");
        try {
          guestLimiter.consume(
            rateLimitIdentity(request, { trustProxy: options.trustProxy ?? false }),
          );
        } catch {
          throw new Error("guest_rate_limited");
        }
        const body = await readJsonBody(request, Math.min(maxBodyBytes, 1_024));
        if (typeof body.refreshCredential !== "string") throw new Error("invalid_identity");
        const guest = await options.guestIdentities.refreshGuest(
          body.refreshCredential,
          acceptedOrigin,
        );
        sendGuestCredential(response, 200, guest, acceptedOrigin);
        return true;
      }
      if (url.pathname === "/v1/identity/guest/forget") {
        if (!options.guestIdentities || !acceptedOrigin) throw new Error("guest_identity_disabled");
        const body = await readJsonBody(request, Math.min(maxBodyBytes, 1_024));
        if (typeof body.refreshCredential !== "string") throw new Error("invalid_identity");
        await options.guestIdentities.forgetGuest(body.refreshCredential, acceptedOrigin);
        sendJson(response, 200, { forgotten: true }, acceptedOrigin);
        return true;
      }
      const credential = bearerCredential(request);
      if (!credential) throw new Error("authentication_failed");
      const identity = await options.identities.verify(credential);
      // A valid principal gets its own budget, while invalid credentials remain
      // subject to the pre-auth IP limiter. No bearer value is retained as a key.
      options.verifiedPrincipalLimiter?.consume(`principal:${identity.userId}`);
      if (url.pathname === "/v1/rooms") {
        const room = await options.access.createRoom(identity.userId);
        const token = await options.access.issueSessionCredential(
          room.roomId,
          identity.userId,
          sessionTtlMs,
          identity.displayName,
          room.initializationId,
        );
        sendJson(response, 201, { roomId: room.roomId, token, role: "owner" }, acceptedOrigin);
        return true;
      }
      const sessionMatch = /^\/v1\/rooms\/([^/]+)\/session$/.exec(url.pathname);
      if (sessionMatch) {
        const roomId = decodeURIComponent(sessionMatch[1]!);
        if (!ROOM_ID.test(roomId)) throw new Error("invalid_room");
        const membership = await options.access.getMembership(roomId, identity.userId);
        const initializationId = await options.access.pendingInitializationForOwner(
          roomId,
          identity.userId,
        );
        const token = await options.access.issueSessionCredential(
          roomId,
          identity.userId,
          sessionTtlMs,
          identity.displayName,
          initializationId,
        );
        sendJson(response, 200, { token, role: membership.role }, acceptedOrigin);
        return true;
      }
      const revokeInviteMatch = /^\/v1\/rooms\/([^/]+)\/invites\/([^/]+)\/revoke$/.exec(
        url.pathname,
      );
      if (revokeInviteMatch) {
        const roomId = decodeURIComponent(revokeInviteMatch[1]!);
        const inviteId = decodeURIComponent(revokeInviteMatch[2]!);
        if (!ROOM_ID.test(roomId) || !ROOM_ID.test(inviteId)) throw new Error("invalid_invite");
        await options.access.revokeInvite(roomId, identity.userId, inviteId);
        sendJson(response, 200, { revoked: true }, acceptedOrigin);
        return true;
      }
      const leaveRoomMatch = /^\/v1\/rooms\/([^/]+)\/leave$/.exec(url.pathname);
      if (leaveRoomMatch) {
        const roomId = decodeURIComponent(leaveRoomMatch[1]!);
        if (!ROOM_ID.test(roomId)) throw new Error("invalid_room");
        await options.access.leaveRoom(roomId, identity.userId);
        sendJson(response, 200, { left: true }, acceptedOrigin);
        return true;
      }
      const inviteMatch = /^\/v1\/rooms\/([^/]+)\/invites$/.exec(url.pathname);
      if (inviteMatch) {
        const roomId = decodeURIComponent(inviteMatch[1]!);
        if (!ROOM_ID.test(roomId)) throw new Error("invalid_room");
        const body = await readJsonBody(request, maxBodyBytes);
        const role = body.role as CollaborationRole;
        const ttlSeconds = body.ttlSeconds;
        if ((role !== "editor" && role !== "viewer") || !Number.isSafeInteger(ttlSeconds)) {
          throw new Error("invalid_invite");
        }
        const invite = await options.access.issueInvite(
          roomId,
          identity.userId,
          role,
          Number(ttlSeconds) * 1_000,
          { reusable: body.reusable === true },
        );
        sendJson(
          response,
          201,
          { token: invite.token, inviteId: invite.claims.inviteId },
          acceptedOrigin,
        );
        return true;
      }
      if (url.pathname === "/v1/invites/accept") {
        const body = await readJsonBody(request, maxBodyBytes);
        if (typeof body.inviteToken !== "string") throw new Error("invalid_invite");
        const membership = await options.access.acceptInvite(body.inviteToken, identity.userId);
        const token = await options.access.issueSessionCredential(
          membership.roomId,
          identity.userId,
          sessionTtlMs,
          identity.displayName,
        );
        sendJson(
          response,
          200,
          { roomId: membership.roomId, role: membership.role, token },
          acceptedOrigin,
        );
        return true;
      }
    } catch (error) {
      if (error instanceof CollaborationAuthError && error.code === "rate_limited") {
        sendJson(response, 429, { error: "rate_limited" }, acceptedOrigin);
        return true;
      }
      rejectRequest(response, 401, acceptedOrigin);
      return true;
    }

    rejectRequest(response, 404, acceptedOrigin);
    return true;
  };
}
