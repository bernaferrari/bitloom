import { resolve } from "node:path";

export interface Limits {
  /** Total parts across all circuits of one blueprint / design. */
  maxParts: number;
  /** Serialised `circuits` of a blueprint or score design. */
  maxCircuitBytes: number;
  /** Cloud save body. */
  maxSaveBytes: number;
  /** Blueprints one device may publish per rolling 24h. */
  blueprintsPerDay: number;
  /** Hard caps that bound disk usage. */
  maxBlueprints: number;
  maxSaves: number;
  maxOrders: number;
}

export interface Bucket {
  capacity: number;
  perSecond: number;
}

export interface Config {
  dataDir: string;
  /** "*" or an explicit allow-list of origins. */
  corsOrigins: "*" | string[];
  /** Use the first X-Forwarded-For hop as the client IP (only behind a proxy you control). */
  trustProxy: boolean;
  /** Optional allow-list of order ids; empty = accept any well-formed id (bounded by maxOrders). */
  orders: string[];
  limits: Limits;
  readRate: Bucket;
  writeRate: Bucket;
  log: boolean;
  now: () => number;
}

export const DEFAULT_LIMITS: Limits = {
  maxParts: 400,
  maxCircuitBytes: 200_000,
  maxSaveBytes: 2_000_000,
  blueprintsPerDay: 20,
  maxBlueprints: 20_000,
  maxSaves: 20_000,
  maxOrders: 500,
};

const num = (v: string | undefined, d: number) => {
  const n = v === undefined || v === "" ? NaN : Number(v);
  return Number.isFinite(n) && n > 0 ? n : d;
};
const list = (v: string | undefined) =>
  (v ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

export function configFromEnv(
  env: NodeJS.ProcessEnv = process.env,
  overrides: Partial<Config> = {},
): Config {
  const origins = list(env.FORGE_CORS_ORIGINS);
  return {
    dataDir: resolve(env.FORGE_DATA_DIR ?? "./data"),
    corsOrigins: origins.length === 0 || origins.includes("*") ? "*" : origins,
    trustProxy: env.FORGE_TRUST_PROXY === "1" || env.FORGE_TRUST_PROXY === "true",
    orders: list(env.FORGE_ORDERS),
    limits: {
      maxParts: num(env.FORGE_MAX_PARTS, DEFAULT_LIMITS.maxParts),
      maxCircuitBytes: num(env.FORGE_MAX_CIRCUIT_BYTES, DEFAULT_LIMITS.maxCircuitBytes),
      maxSaveBytes: num(env.FORGE_MAX_SAVE_BYTES, DEFAULT_LIMITS.maxSaveBytes),
      blueprintsPerDay: num(env.FORGE_BLUEPRINTS_PER_DAY, DEFAULT_LIMITS.blueprintsPerDay),
      maxBlueprints: num(env.FORGE_MAX_BLUEPRINTS, DEFAULT_LIMITS.maxBlueprints),
      maxSaves: num(env.FORGE_MAX_SAVES, DEFAULT_LIMITS.maxSaves),
      maxOrders: num(env.FORGE_MAX_ORDERS, DEFAULT_LIMITS.maxOrders),
    },
    readRate: {
      capacity: num(env.FORGE_READ_BURST, 120),
      perSecond: num(env.FORGE_READ_PER_SEC, 4),
    },
    writeRate: {
      capacity: num(env.FORGE_WRITE_BURST, 30),
      perSecond: num(env.FORGE_WRITE_PER_SEC, 0.5),
    },
    log: env.FORGE_LOG === "1",
    now: Date.now,
    ...overrides,
  };
}
