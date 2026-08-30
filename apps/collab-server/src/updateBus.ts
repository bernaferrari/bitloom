import { createClient, type RedisClientType } from "redis";

export type RoomUpdateHandler = (update: Uint8Array) => void | Promise<void>;

export interface CollaborationUpdateBus {
  subscribe(
    roomId: string,
    instanceId: string,
    handler: RoomUpdateHandler,
  ): Promise<() => Promise<void>>;
  publish(roomId: string, instanceId: string, update: Uint8Array): Promise<void>;
  close(): Promise<void>;
}

function channelFor(prefix: string, roomId: string): string {
  return `${prefix}:${roomId}`;
}

/** Deterministic process-local bus used by tests and single-process deployments. */
export class MemoryCollaborationUpdateBus implements CollaborationUpdateBus {
  private readonly rooms = new Map<string, Map<RoomUpdateHandler, string>>();

  get activeSubscriptionCount(): number {
    return [...this.rooms.values()].reduce((total, handlers) => total + handlers.size, 0);
  }

  async subscribe(
    roomId: string,
    instanceId: string,
    handler: RoomUpdateHandler,
  ): Promise<() => Promise<void>> {
    const handlers = this.rooms.get(roomId) ?? new Map<RoomUpdateHandler, string>();
    handlers.set(handler, instanceId);
    this.rooms.set(roomId, handlers);
    return async () => {
      handlers.delete(handler);
      if (handlers.size === 0) this.rooms.delete(roomId);
    };
  }

  async publish(roomId: string, instanceId: string, update: Uint8Array): Promise<void> {
    const handlers = [...(this.rooms.get(roomId)?.entries() ?? [])];
    await Promise.all(
      handlers
        .filter(([, owner]) => owner !== instanceId)
        .map(([handler]) => handler(new Uint8Array(update))),
    );
  }

  async close(): Promise<void> {
    this.rooms.clear();
  }
}

export type RedisCollaborationUpdateBusOptions = Readonly<{
  url: string;
  channelPrefix?: string;
  maxUpdateBytes?: number;
  onError?: (error: unknown, operation: string) => void;
}>;

/** Redis pub/sub adapter for room-affine multi-instance collaboration. */
export class RedisCollaborationUpdateBus implements CollaborationUpdateBus {
  private readonly prefix: string;
  private readonly maxUpdateBytes: number;
  private readonly onError: ((error: unknown, operation: string) => void) | undefined;
  private readonly publisher: RedisClientType;
  private readonly subscriber: RedisClientType;
  private readonly subscriptions = new Map<string, Set<RoomUpdateHandler>>();
  private connected = false;

  private constructor(
    options: RedisCollaborationUpdateBusOptions,
    publisher: RedisClientType,
    subscriber: RedisClientType,
  ) {
    this.prefix = options.channelPrefix ?? "signal-foundry:room";
    this.maxUpdateBytes = options.maxUpdateBytes ?? 512 * 1024;
    this.onError = options.onError;
    this.publisher = publisher;
    this.subscriber = subscriber;
  }

  static async connect(
    options: RedisCollaborationUpdateBusOptions,
  ): Promise<RedisCollaborationUpdateBus> {
    if (!options.url) throw new Error("COLLAB_REDIS_URL is required for Redis collaboration mode");
    const publisher = createClient({ url: options.url });
    const subscriber = publisher.duplicate();
    publisher.on("error", (error) => options.onError?.(error, "publisher"));
    subscriber.on("error", (error) => options.onError?.(error, "subscriber"));
    await Promise.all([publisher.connect(), subscriber.connect()]);
    const bus = new RedisCollaborationUpdateBus(options, publisher, subscriber);
    bus.connected = true;
    return bus;
  }

  async subscribe(
    roomId: string,
    instanceId: string,
    handler: RoomUpdateHandler,
  ): Promise<() => Promise<void>> {
    if (!this.connected) throw new Error("Redis collaboration bus is not connected");
    const channel = channelFor(this.prefix, roomId);
    let handlers = this.subscriptions.get(channel);
    if (!handlers) {
      handlers = new Set<RoomUpdateHandler>();
      this.subscriptions.set(channel, handlers);
      try {
        await this.subscriber.subscribe(channel, (encoded) => {
          let envelope: { instanceId?: unknown; update?: unknown };
          try {
            envelope = JSON.parse(encoded) as { instanceId?: unknown; update?: unknown };
          } catch {
            return;
          }
          if (
            envelope.instanceId === instanceId ||
            typeof envelope.instanceId !== "string" ||
            typeof envelope.update !== "string"
          )
            return;
          let bytes: Uint8Array;
          try {
            bytes = Uint8Array.from(Buffer.from(envelope.update, "base64"));
          } catch {
            return;
          }
          if (bytes.byteLength > this.maxUpdateBytes) return;
          void Promise.all(
            [...(this.subscriptions.get(channel) ?? [])].map((listener) => listener(bytes)),
          ).catch((error) => this.onError?.(error, "fanout"));
        });
      } catch (error) {
        this.subscriptions.delete(channel);
        this.onError?.(error, "subscribe");
        throw error;
      }
    }
    handlers.add(handler);
    return async () => {
      const current = this.subscriptions.get(channel);
      current?.delete(handler);
      if (current && current.size === 0) {
        this.subscriptions.delete(channel);
        try {
          await this.subscriber.unsubscribe(channel);
        } catch (error) {
          this.onError?.(error, "unsubscribe");
          throw error;
        }
      }
    };
  }

  async publish(roomId: string, instanceId: string, update: Uint8Array): Promise<void> {
    if (!this.connected) throw new Error("Redis collaboration bus is not connected");
    if (update.byteLength > this.maxUpdateBytes)
      throw new Error("collaboration update exceeds bus limit");
    try {
      await this.publisher.publish(
        channelFor(this.prefix, roomId),
        JSON.stringify({ instanceId, update: Buffer.from(update).toString("base64") }),
      );
    } catch (error) {
      this.onError?.(error, "publish");
      throw error;
    }
  }

  async close(): Promise<void> {
    if (!this.connected) return;
    this.connected = false;
    this.subscriptions.clear();
    await Promise.all([this.subscriber.quit(), this.publisher.quit()]);
  }
}
