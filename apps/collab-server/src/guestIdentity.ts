import { createHash, randomBytes, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { createClient, type RedisClientType } from "redis";
import { CollaborationAuthError } from "./errors.js";
import { normalizeIdentityText, type SignedIdentityVerifier } from "./identity.js";

export const GUEST_IDENTITY_TTL_MS = 15 * 60 * 1_000;
export const GUEST_REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1_000;

export type GuestRefreshRecord = {
  credentialHash: string;
  userId: string;
  displayName: string;
  origin: string;
  expiresAt: number;
  status: "active" | "rotated" | "revoked";
};
type GuestRefreshReplacement = Pick<
  GuestRefreshRecord,
  "credentialHash" | "origin" | "expiresAt" | "status"
>;

export interface GuestRefreshStore {
  create(record: GuestRefreshRecord): Promise<void>;
  rotate(
    credentialHash: string,
    origin: string,
    replacement: GuestRefreshReplacement,
    now: number,
  ): Promise<GuestRefreshRecord | null>;
  revoke(credentialHash: string, origin: string, now: number): Promise<boolean>;
}

type GuestRefreshState = { version: 1; records: GuestRefreshRecord[] };
const EMPTY_STATE: GuestRefreshState = { version: 1, records: [] };

function parseState(value: unknown): GuestRefreshState {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("guest_refresh_store_invalid");
  }
  const candidate = value as Record<string, unknown>;
  if (candidate.version !== 1 || !Array.isArray(candidate.records)) {
    throw new Error("guest_refresh_store_invalid");
  }
  const records = candidate.records.map((record): GuestRefreshRecord => {
    if (typeof record !== "object" || record === null || Array.isArray(record)) {
      throw new Error("guest_refresh_store_invalid");
    }
    const item = record as Record<string, unknown>;
    if (
      typeof item.credentialHash !== "string" ||
      typeof item.userId !== "string" ||
      typeof item.displayName !== "string" ||
      typeof item.origin !== "string" ||
      !Number.isSafeInteger(item.expiresAt) ||
      (item.status !== "active" && item.status !== "rotated" && item.status !== "revoked")
    ) {
      throw new Error("guest_refresh_store_invalid");
    }
    return item as GuestRefreshRecord;
  });
  return { version: 1, records };
}

export class FileGuestRefreshStore implements GuestRefreshStore {
  private queue: Promise<void> = Promise.resolve();

  constructor(private readonly path: string) {}

  private async readState(): Promise<GuestRefreshState> {
    try {
      return parseState(JSON.parse(await readFile(this.path, "utf8")));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return structuredClone(EMPTY_STATE);
      throw error;
    }
  }

  private async mutate<T>(operation: (state: GuestRefreshState) => T): Promise<T> {
    let result!: T;
    const next = this.queue.then(async () => {
      const state = await this.readState();
      result = operation(state);
      await mkdir(dirname(this.path), { recursive: true });
      const temporary = `${this.path}.${process.pid}.${randomUUID()}.tmp`;
      await writeFile(temporary, `${JSON.stringify(state)}\n`, { mode: 0o600 });
      await rename(temporary, this.path);
    });
    this.queue = next.catch(() => undefined);
    await next;
    return result;
  }

  async create(record: GuestRefreshRecord): Promise<void> {
    await this.mutate((state) => {
      if (state.records.some((candidate) => candidate.credentialHash === record.credentialHash)) {
        throw new Error("guest_refresh_collision");
      }
      state.records.push(record);
    });
  }

  async rotate(
    credentialHash: string,
    origin: string,
    replacement: GuestRefreshReplacement,
    now: number,
  ): Promise<GuestRefreshRecord | null> {
    return this.mutate((state) => {
      const current = state.records.find(
        (candidate) => candidate.credentialHash === credentialHash,
      );
      if (
        !current ||
        current.status !== "active" ||
        current.origin !== origin ||
        current.expiresAt <= now
      )
        return null;
      state.records = state.records.filter(
        (candidate) =>
          candidate.status === "active" &&
          candidate.expiresAt > now &&
          candidate.credentialHash !== credentialHash,
      );
      state.records.push({
        ...replacement,
        userId: current.userId,
        displayName: current.displayName,
      });
      return { ...current };
    });
  }

  async revoke(credentialHash: string, origin: string, now: number): Promise<boolean> {
    return this.mutate((state) => {
      const current = state.records.find(
        (candidate) => candidate.credentialHash === credentialHash,
      );
      if (
        !current ||
        current.status !== "active" ||
        current.origin !== origin ||
        current.expiresAt <= now
      )
        return false;
      state.records = state.records.filter(
        (candidate) =>
          candidate.status === "active" &&
          candidate.expiresAt > now &&
          candidate.credentialHash !== credentialHash,
      );
      return true;
    });
  }
}

export type RedisGuestRefreshStoreOptions = Readonly<{
  url: string;
  key?: string;
  maxStateBytes?: number;
  maxAttempts?: number;
  onError?: (error: unknown) => void;
}>;

const DEFAULT_REDIS_GUEST_STATE_BYTES = 1 * 1024 * 1024;

/** Shared guest recovery storage; rotations and revocations are one Redis transaction. */
export class RedisGuestRefreshStore implements GuestRefreshStore {
  private readonly key: string;
  private readonly maxStateBytes: number;
  private readonly maxAttempts: number;
  private readonly client: RedisClientType;
  private queue: Promise<void> = Promise.resolve();
  private connected = true;

  private constructor(options: RedisGuestRefreshStoreOptions, client: RedisClientType) {
    this.key = options.key ?? "signal-foundry:collaboration:guest-identities:v1";
    this.maxStateBytes = options.maxStateBytes ?? DEFAULT_REDIS_GUEST_STATE_BYTES;
    this.maxAttempts = options.maxAttempts ?? 8;
    this.client = client;
  }

  static async connect(options: RedisGuestRefreshStoreOptions): Promise<RedisGuestRefreshStore> {
    if (!options.url) throw new Error("COLLAB_REDIS_URL is required for Redis guest storage");
    if (
      !Number.isSafeInteger(options.maxStateBytes ?? DEFAULT_REDIS_GUEST_STATE_BYTES) ||
      (options.maxStateBytes ?? DEFAULT_REDIS_GUEST_STATE_BYTES) < 1_024
    ) {
      throw new Error("invalid Redis guest state limit");
    }
    const client = createClient({ url: options.url });
    client.on("error", (error) => options.onError?.(error));
    await client.connect();
    return new RedisGuestRefreshStore(options, client);
  }

  private async readState(): Promise<GuestRefreshState> {
    const raw = await this.client.get(this.key);
    return raw === null ? structuredClone(EMPTY_STATE) : parseState(JSON.parse(raw));
  }

  private async mutate<T>(operation: (state: GuestRefreshState) => T): Promise<T> {
    let result!: T;
    const next = this.queue.then(async () => {
      for (let attempt = 0; attempt < this.maxAttempts; attempt += 1) {
        await this.client.watch(this.key);
        try {
          const state = await this.readState();
          result = operation(state);
          const encoded = `${JSON.stringify(state)}\n`;
          if (Buffer.byteLength(encoded) > this.maxStateBytes)
            throw new Error("guest_state_too_large");
          const committed = await this.client.multi().set(this.key, encoded).exec();
          if (committed !== null) return result;
        } catch (error) {
          await this.client.unwatch();
          throw error;
        }
      }
      throw new Error("guest_state_conflict");
    });
    this.queue = next.then(
      () => undefined,
      () => undefined,
    );
    await next;
    return result;
  }

  async create(record: GuestRefreshRecord): Promise<void> {
    await this.mutate((state) => {
      if (state.records.some((candidate) => candidate.credentialHash === record.credentialHash)) {
        throw new Error("guest_refresh_collision");
      }
      state.records.push(record);
    });
  }

  async rotate(
    credentialHash: string,
    origin: string,
    replacement: GuestRefreshReplacement,
    now: number,
  ): Promise<GuestRefreshRecord | null> {
    return this.mutate((state) => {
      const current = state.records.find(
        (candidate) => candidate.credentialHash === credentialHash,
      );
      if (
        !current ||
        current.status !== "active" ||
        current.origin !== origin ||
        current.expiresAt <= now
      )
        return null;
      state.records = state.records.filter(
        (candidate) =>
          candidate.status === "active" &&
          candidate.expiresAt > now &&
          candidate.credentialHash !== credentialHash,
      );
      state.records.push({
        ...replacement,
        userId: current.userId,
        displayName: current.displayName,
      });
      return { ...current };
    });
  }

  async revoke(credentialHash: string, origin: string, now: number): Promise<boolean> {
    return this.mutate((state) => {
      const current = state.records.find(
        (candidate) => candidate.credentialHash === credentialHash,
      );
      if (
        !current ||
        current.status !== "active" ||
        current.origin !== origin ||
        current.expiresAt <= now
      )
        return false;
      state.records = state.records.filter(
        (candidate) =>
          candidate.status === "active" &&
          candidate.expiresAt > now &&
          candidate.credentialHash !== credentialHash,
      );
      return true;
    });
  }

  async close(): Promise<void> {
    if (!this.connected) return;
    this.connected = false;
    await this.queue;
    await this.client.quit();
  }
}

export type GuestCredentialPair = {
  credential: string;
  expiresAt: number;
  refreshCredential: string;
  refreshExpiresAt: number;
  identity: { userId: string; displayName: string };
};

function opaqueCredential(): string {
  return randomBytes(32).toString("base64url");
}

function credentialHash(credential: string): string {
  return createHash("sha256").update(credential, "utf8").digest("base64url");
}

export interface GuestIdentityIssuer {
  issueGuest(displayName: string, origin: string): Promise<GuestCredentialPair>;
  refreshGuest(refreshCredential: string, origin: string): Promise<GuestCredentialPair>;
  forgetGuest(refreshCredential: string, origin: string): Promise<void>;
}

export class DurableGuestIdentityIssuer implements GuestIdentityIssuer {
  constructor(
    private readonly identities: SignedIdentityVerifier,
    private readonly store: GuestRefreshStore,
    private readonly now: () => number = Date.now,
  ) {}

  private pair(
    userId: string,
    displayName: string,
    refreshCredential: string,
  ): GuestCredentialPair {
    const issuedAt = this.now();
    return {
      credential: this.identities.issue(userId, displayName, GUEST_IDENTITY_TTL_MS),
      expiresAt: issuedAt + GUEST_IDENTITY_TTL_MS,
      refreshCredential,
      refreshExpiresAt: issuedAt + GUEST_REFRESH_TTL_MS,
      identity: { userId, displayName },
    };
  }

  async issueGuest(displayName: string, origin: string): Promise<GuestCredentialPair> {
    displayName = normalizeIdentityText(displayName);
    const userId = `guest-${randomUUID()}`;
    const refreshCredential = opaqueCredential();
    const pair = this.pair(userId, displayName, refreshCredential);
    await this.store.create({
      credentialHash: credentialHash(refreshCredential),
      userId,
      displayName,
      origin,
      expiresAt: pair.refreshExpiresAt,
      status: "active",
    });
    return pair;
  }

  async refreshGuest(refreshCredential: string, origin: string): Promise<GuestCredentialPair> {
    if (!/^[A-Za-z0-9_-]{40,64}$/.test(refreshCredential)) {
      throw new CollaborationAuthError("credential_invalid");
    }
    const replacementCredential = opaqueCredential();
    const now = this.now();
    const replacement: GuestRefreshReplacement = {
      credentialHash: credentialHash(replacementCredential),
      origin,
      expiresAt: now + GUEST_REFRESH_TTL_MS,
      status: "active",
    };
    const previous = await this.store.rotate(
      credentialHash(refreshCredential),
      origin,
      replacement,
      now,
    );
    if (!previous) throw new CollaborationAuthError("credential_invalid");
    return this.pair(previous.userId, previous.displayName, replacementCredential);
  }

  async forgetGuest(refreshCredential: string, origin: string): Promise<void> {
    if (!(await this.store.revoke(credentialHash(refreshCredential), origin, this.now()))) {
      throw new CollaborationAuthError("credential_invalid");
    }
  }
}
