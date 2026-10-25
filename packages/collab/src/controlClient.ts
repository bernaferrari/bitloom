import type { CollaborationRole } from "./protocol";

export class CollaborationControlError extends Error {
  constructor(readonly status: number) {
    super("collaboration_request_rejected");
    this.name = "CollaborationControlError";
  }
}

export type CollaborationControlClientOptions = {
  baseUrl: string;
  identityCredential: string | (() => string | Promise<string>);
  fetch?: typeof globalThis.fetch;
};

export type GuestIdentity = {
  credential: string;
  displayName: string;
  expiresAt: number;
  refreshCredential: string;
  refreshExpiresAt: number;
};

function isRole(value: unknown): value is CollaborationRole {
  return value === "owner" || value === "editor" || value === "viewer";
}

export class CollaborationControlClient {
  private readonly fetch: typeof globalThis.fetch;

  constructor(private readonly options: CollaborationControlClientOptions) {
    this.fetch = options.fetch ?? globalThis.fetch.bind(globalThis);
  }

  private async credential(): Promise<string> {
    return typeof this.options.identityCredential === "function"
      ? await this.options.identityCredential()
      : this.options.identityCredential;
  }

  private async post(
    path: string,
    body?: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const response = await this.fetch(new URL(path, this.options.baseUrl), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${await this.credential()}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!response.ok) throw new CollaborationControlError(response.status);
    const value: unknown = await response.json();
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      throw new CollaborationControlError(502);
    }
    return value as Record<string, unknown>;
  }

  static async bootstrapGuest(
    baseUrl: string,
    displayName: string,
    fetchImplementation: typeof globalThis.fetch = globalThis.fetch.bind(globalThis),
  ): Promise<GuestIdentity> {
    return CollaborationControlClient.guestCredentialRequest(
      baseUrl,
      "/v1/identity/guest",
      { displayName },
      fetchImplementation,
    );
  }

  static async refreshGuest(
    baseUrl: string,
    refreshCredential: string,
    fetchImplementation: typeof globalThis.fetch = globalThis.fetch.bind(globalThis),
  ): Promise<GuestIdentity> {
    return CollaborationControlClient.guestCredentialRequest(
      baseUrl,
      "/v1/identity/guest/refresh",
      { refreshCredential },
      fetchImplementation,
    );
  }

  static async forgetGuest(
    baseUrl: string,
    refreshCredential: string,
    fetchImplementation: typeof globalThis.fetch = globalThis.fetch.bind(globalThis),
  ): Promise<void> {
    const response = await fetchImplementation(new URL("/v1/identity/guest/forget", baseUrl), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshCredential }),
    });
    if (!response.ok) throw new CollaborationControlError(response.status);
  }

  private static async guestCredentialRequest(
    baseUrl: string,
    path: string,
    body: Record<string, unknown>,
    fetchImplementation: typeof globalThis.fetch,
  ): Promise<GuestIdentity> {
    const response = await fetchImplementation(new URL(path, baseUrl), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new CollaborationControlError(response.status);
    const value: unknown = await response.json();
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      throw new CollaborationControlError(502);
    }
    const candidate = value as Record<string, unknown>;
    if (
      typeof candidate.credential !== "string" ||
      typeof candidate.displayName !== "string" ||
      !Number.isSafeInteger(candidate.expiresAt) ||
      typeof candidate.refreshCredential !== "string" ||
      !Number.isSafeInteger(candidate.refreshExpiresAt)
    )
      throw new CollaborationControlError(502);
    return candidate as GuestIdentity;
  }

  async openSession(roomId: string): Promise<{ token: string; role: CollaborationRole }> {
    const value = await this.post(`/v1/rooms/${encodeURIComponent(roomId)}/session`);
    if (typeof value.token !== "string" || !isRole(value.role)) {
      throw new CollaborationControlError(502);
    }
    return { token: value.token, role: value.role };
  }

  async createRoom(): Promise<{ roomId: string; token: string; role: "owner" }> {
    const value = await this.post("/v1/rooms");
    if (
      typeof value.roomId !== "string" ||
      typeof value.token !== "string" ||
      value.role !== "owner"
    ) {
      throw new CollaborationControlError(502);
    }
    return { roomId: value.roomId, token: value.token, role: "owner" };
  }

  async createInvite(
    roomId: string,
    role: "editor" | "viewer",
    ttlSeconds: number,
    options: { reusable?: boolean } = {},
  ): Promise<{ token: string; inviteId: string }> {
    const value = await this.post(`/v1/rooms/${encodeURIComponent(roomId)}/invites`, {
      role,
      ttlSeconds,
      ...(options.reusable ? { reusable: true } : {}),
    });
    if (typeof value.token !== "string" || typeof value.inviteId !== "string") {
      throw new CollaborationControlError(502);
    }
    return { token: value.token, inviteId: value.inviteId };
  }

  async acceptInvite(inviteToken: string): Promise<{
    roomId: string;
    role: CollaborationRole;
    token: string;
  }> {
    const value = await this.post("/v1/invites/accept", { inviteToken });
    if (
      typeof value.roomId !== "string" ||
      typeof value.token !== "string" ||
      !isRole(value.role)
    ) {
      throw new CollaborationControlError(502);
    }
    return { roomId: value.roomId, role: value.role, token: value.token };
  }

  async revokeInvite(roomId: string, inviteId: string): Promise<void> {
    await this.post(
      `/v1/rooms/${encodeURIComponent(roomId)}/invites/${encodeURIComponent(inviteId)}/revoke`,
    );
  }

  async leaveRoom(roomId: string): Promise<void> {
    await this.post(`/v1/rooms/${encodeURIComponent(roomId)}/leave`);
  }
}
