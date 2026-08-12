/** Branded product identifiers. Stable across codecs and Yjs keys. */

export type Brand<T, B extends string> = T & { readonly __brand: B };

export type ProjectId = Brand<string, "ProjectId">;
export type CircuitId = Brand<string, "CircuitId">;
export type ComponentId = Brand<string, "ComponentId">;
export type WireId = Brand<string, "WireId">;
export type JunctionId = Brand<string, "JunctionId">;
export type NetId = Brand<string, "NetId">;
export type PinId = Brand<string, "PinId">;

const ID_PREFIX = "cs_";
const ID_PATTERN = /^cs_[0-9a-hjkmnp-tv-z]{26}$/i;

/** Crockford base32 alphabet (ULID-compatible, no I/L/O/U). */
const ENCODING = "0123456789abcdefghjkmnpqrstvwxyz";

function encodeTime(now: number, len: number): string {
  let t = now;
  let out = "";
  for (let i = 0; i < len; i++) {
    out = ENCODING[t % 32] + out;
    t = Math.floor(t / 32);
  }
  return out;
}

function encodeRandom(len: number, random: () => number = Math.random): string {
  let out = "";
  for (let i = 0; i < len; i++) {
    out += ENCODING[Math.floor(random() * 32)]!;
  }
  return out;
}

/** Generate a `cs_` + 26-char ULID-style id. */
export function createId(random?: () => number): string {
  const time = encodeTime(Date.now(), 10);
  const rand = encodeRandom(16, random);
  return `${ID_PREFIX}${time}${rand}`;
}

export function createProjectId(random?: () => number): ProjectId {
  return createId(random) as ProjectId;
}

export function createCircuitId(random?: () => number): CircuitId {
  return createId(random) as CircuitId;
}

export function createComponentId(random?: () => number): ComponentId {
  return createId(random) as ComponentId;
}

export function createWireId(random?: () => number): WireId {
  return createId(random) as WireId;
}

export function createJunctionId(random?: () => number): JunctionId {
  return createId(random) as JunctionId;
}

export function isProductId(value: string): boolean {
  return ID_PATTERN.test(value);
}

export function assertProductId(value: string, label = "id"): asserts value is string {
  if (!isProductId(value)) {
    throw new Error(`Invalid ${label}: expected cs_ + 26 crockford chars, got ${value}`);
  }
}
