export type RedisHealthEvent = Readonly<{
  type: "redis_failure" | "redis_recovered";
  operation: string;
  consecutiveFailures: number;
  consecutiveSuccesses: number;
  error?: { name: string; message: string };
}>;

export type RedisHealthSnapshot = Readonly<{
  configured: boolean;
  ready: boolean;
  consecutiveFailures: number;
  consecutiveSuccesses: number;
}>;

const RECOVERY_SUCCESS_THRESHOLD = 2;

/** Small bounded state machine shared by Redis storage and fan-out paths. */
export class RedisHealth {
  private healthy = true;
  private consecutiveFailures = 0;
  private consecutiveSuccesses = 0;

  constructor(
    private readonly configured: boolean,
    private readonly onEvent?: (event: RedisHealthEvent) => void,
  ) {}

  recordFailure(error: unknown, operation: string): void {
    this.healthy = false;
    this.consecutiveFailures = Math.min(this.consecutiveFailures + 1, 1_000);
    this.consecutiveSuccesses = 0;
    this.onEvent?.({
      type: "redis_failure",
      operation,
      consecutiveFailures: this.consecutiveFailures,
      consecutiveSuccesses: this.consecutiveSuccesses,
      error: describeError(error),
    });
  }

  recordSuccess(operation: string): void {
    this.consecutiveFailures = 0;
    this.consecutiveSuccesses = Math.min(this.consecutiveSuccesses + 1, RECOVERY_SUCCESS_THRESHOLD);
    if (!this.healthy && this.consecutiveSuccesses >= RECOVERY_SUCCESS_THRESHOLD) {
      this.healthy = true;
      this.onEvent?.({
        type: "redis_recovered",
        operation,
        consecutiveFailures: this.consecutiveFailures,
        consecutiveSuccesses: this.consecutiveSuccesses,
      });
    }
  }

  snapshot(): RedisHealthSnapshot {
    return {
      configured: this.configured,
      ready: !this.configured || this.healthy,
      consecutiveFailures: this.consecutiveFailures,
      consecutiveSuccesses: this.consecutiveSuccesses,
    };
  }
}

function describeError(error: unknown): { name: string; message: string } {
  if (error instanceof Error) return { name: error.name, message: error.message.slice(0, 160) };
  return { name: "UnknownError", message: String(error).slice(0, 160) };
}

/** Observe every async method without changing the storage interfaces. */
export function observeRedisMethods<T extends object>(
  component: T,
  health: RedisHealth,
  componentName: string,
): T {
  return new Proxy(component, {
    get(target, property, receiver) {
      const value = Reflect.get(target, property, receiver);
      if (typeof value !== "function") return value;
      return (...args: unknown[]) =>
        Promise.resolve(Reflect.apply(value, target, args)).then(
          (result) => {
            health.recordSuccess(`${componentName}.${String(property)}`);
            return result;
          },
          (error) => {
            health.recordFailure(error, `${componentName}.${String(property)}`);
            throw error;
          },
        );
    },
  });
}
