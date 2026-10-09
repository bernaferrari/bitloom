/*
 * Anonymous identity: a random device id (UUID) plus an optional display name, both in localStorage.
 * The device id doubles as the secret for the cloud save, so it is never shown on leaderboards and
 * never sent in a URL query string. To move a save to another browser, the player copies it as a
 * "sync code" and pastes it there (see `setDeviceId`).
 */

export const DEVICE_KEY = "forge:device";
export const NAME_KEY = "forge:name";
const DEVICE_RE = /^[A-Za-z0-9_-]{32,64}$/;
export const NAME_MAX = 24;

let memoryId: string | null = null; // fallback when storage is unavailable (private mode)

function randomUuid(): string {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === "function") return c.randomUUID();
  const b = new Uint8Array(16);
  if (c && typeof c.getRandomValues === "function") c.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export const isValidDeviceId = (id: string) => DEVICE_RE.test(id);

/** The stable anonymous id for this browser, created on first use. */
export function getDeviceId(): string {
  try {
    const saved = localStorage.getItem(DEVICE_KEY);
    if (saved && isValidDeviceId(saved)) return saved;
    const id = memoryId ?? randomUuid();
    localStorage.setItem(DEVICE_KEY, id);
    memoryId = id;
    return id;
  } catch {
    return (memoryId ??= randomUuid());
  }
}

/** Adopt another device's id (its "sync code"). Returns false if the code is malformed. */
export function setDeviceId(code: string): boolean {
  const id = code.trim();
  if (!isValidDeviceId(id)) return false;
  memoryId = id;
  try {
    localStorage.setItem(DEVICE_KEY, id);
  } catch {
    /* memory only */
  }
  return true;
}

/** Same rules as the server: no control/bidi/zero-width chars or angle brackets, ≤ 24 code points. */
export function sanitizeName(raw: string): string {
  const s = raw
    .normalize("NFKC")
    // oxlint-disable-next-line no-control-regex -- stripping control characters is the point
    .replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const cps = Array.from(s);
  return cps.length > NAME_MAX ? cps.slice(0, NAME_MAX).join("").trim() : s;
}

export function getDisplayName(): string {
  try {
    return sanitizeName(localStorage.getItem(NAME_KEY) ?? "");
  } catch {
    return "";
  }
}

export function setDisplayName(name: string): string {
  const clean = sanitizeName(name);
  try {
    if (clean) localStorage.setItem(NAME_KEY, clean);
    else localStorage.removeItem(NAME_KEY);
  } catch {
    /* ignore */
  }
  return clean;
}
