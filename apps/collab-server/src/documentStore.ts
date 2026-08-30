import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createClient, type RedisClientType } from "redis";
import * as Y from "yjs";

export interface DurableDocumentStore {
  read(documentName: string): Promise<Uint8Array | null>;
  write(documentName: string, state: Uint8Array): Promise<void>;
}

export class FileDocumentStore implements DurableDocumentStore {
  constructor(private readonly directory: string) {}

  private path(documentName: string): string {
    const digest = createHash("sha256").update(documentName).digest("hex");
    return join(this.directory, `${digest}.yjs`);
  }

  async read(documentName: string): Promise<Uint8Array | null> {
    try {
      return new Uint8Array(await readFile(this.path(documentName)));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  }

  async write(documentName: string, state: Uint8Array): Promise<void> {
    await mkdir(this.directory, { recursive: true });
    const destination = this.path(documentName);
    const temporary = `${destination}.${process.pid}.${randomUUID()}.tmp`;
    await writeFile(temporary, state);
    await rename(temporary, destination);
  }
}

type RedisClient = RedisClientType;

export type RedisDocumentStoreOptions = Readonly<{
  url: string;
  keyPrefix?: string;
  maxStateBytes?: number;
  onError?: (error: unknown) => void;
}>;

const DEFAULT_MAX_REDIS_DOCUMENT_BYTES = 4 * 1024 * 1024;

/** Shared Yjs checkpoint storage. Writes merge snapshots atomically under Redis WATCH. */
export class RedisDocumentStore implements DurableDocumentStore {
  private readonly keyPrefix: string;
  private readonly maxStateBytes: number;
  private readonly client: RedisClient;
  private readonly queue = new Map<string, Promise<void>>();
  private connected = true;

  private constructor(options: RedisDocumentStoreOptions, client: RedisClient) {
    this.keyPrefix = options.keyPrefix ?? "signal-foundry:collaboration:document:";
    this.maxStateBytes = options.maxStateBytes ?? DEFAULT_MAX_REDIS_DOCUMENT_BYTES;
    this.client = client;
  }

  static async connect(options: RedisDocumentStoreOptions): Promise<RedisDocumentStore> {
    if (!options.url) throw new Error("COLLAB_REDIS_URL is required for Redis document storage");
    if (
      !Number.isSafeInteger(options.maxStateBytes ?? DEFAULT_MAX_REDIS_DOCUMENT_BYTES) ||
      (options.maxStateBytes ?? DEFAULT_MAX_REDIS_DOCUMENT_BYTES) < 1_024
    ) {
      throw new Error("invalid Redis document state limit");
    }
    const client = createClient({ url: options.url }) as RedisClient;
    client.on("error", (error) => options.onError?.(error));
    await client.connect();
    return new RedisDocumentStore(options, client);
  }

  private key(documentName: string): string {
    return `${this.keyPrefix}${createHash("sha256").update(documentName).digest("hex")}`;
  }

  async read(documentName: string): Promise<Uint8Array | null> {
    if (!this.connected) throw new Error("document_store_closed");
    const encoded = await this.client.get(this.key(documentName));
    if (encoded === null) return null;
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(encoded) || encoded.length % 4 !== 0) {
      throw new Error("document_store_invalid");
    }
    const state = Buffer.from(encoded, "base64");
    if (state.byteLength > this.maxStateBytes) throw new Error("document_state_too_large");
    return new Uint8Array(state);
  }

  async write(documentName: string, state: Uint8Array): Promise<void> {
    if (!this.connected) throw new Error("document_store_closed");
    if (state.byteLength > this.maxStateBytes) throw new Error("document_state_too_large");
    const key = this.key(documentName);
    const previous = this.queue.get(key) ?? Promise.resolve();
    const next = previous.then(async () => {
      for (let attempt = 0; attempt < 8; attempt += 1) {
        await this.client.watch(key);
        try {
          const existing = await this.client.get(key);
          const merged = new Y.Doc();
          let committed: unknown[] | null;
          try {
            if (existing !== null) {
              if (!/^[A-Za-z0-9+/]*={0,2}$/.test(existing) || existing.length % 4 !== 0) {
                throw new Error("document_store_invalid");
              }
              Y.applyUpdate(merged, Buffer.from(existing, "base64"));
            }
            Y.applyUpdate(merged, state);
            const mergedState = Y.encodeStateAsUpdate(merged);
            if (mergedState.byteLength > this.maxStateBytes)
              throw new Error("document_state_too_large");
            const encoded = Buffer.from(mergedState).toString("base64");
            committed = await this.client.multi().set(key, encoded).exec();
          } finally {
            merged.destroy();
          }
          if (committed !== null) return;
        } catch (error) {
          await this.client.unwatch();
          throw error;
        }
      }
      throw new Error("document_state_conflict");
    });
    const completion = next.then(
      () => undefined,
      () => undefined,
    );
    this.queue.set(key, completion);
    try {
      await next;
    } finally {
      if (this.queue.get(key) === completion) this.queue.delete(key);
    }
  }

  async close(): Promise<void> {
    if (!this.connected) return;
    this.connected = false;
    await Promise.all([...this.queue.values()]);
    await this.client.quit();
  }
}
