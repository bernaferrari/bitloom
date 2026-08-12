const MAX_EXTERNAL_URL_LENGTH = 2_048;
const MAX_ACHIEVEMENT_FIELD_LENGTH = 128;
const MAX_CRASH_MESSAGE_LENGTH = 500;
const MAX_CRASH_STACK_LENGTH = 4_000;
const MAX_CRASH_PATH_LENGTH = 200;

const achievementField = /^[A-Za-z0-9_.:-]+$/;

export const rendererContentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob:",
  "worker-src 'self' blob:",
  "connect-src 'self' http://localhost:* http://127.0.0.1:* https: ws: wss:",
].join("; ");

export type ValidAchievementPayload = {
  id: string;
  api: string;
};

export type ValidCrashPayload = {
  at: number;
  message: string;
  stack?: string;
  path?: string;
};

function boundedString(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== "string" || value.length === 0 || value.length > maxLength) return undefined;
  if (value.includes("\0")) return undefined;
  return value;
}

/** Only ordinary web links may be handed to the operating system. */
export function isAllowedExternalUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > MAX_EXTERNAL_URL_LENGTH) {
    return false;
  }
  try {
    const url = new URL(value);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      url.hostname.length > 0 &&
      url.username.length === 0 &&
      url.password.length === 0
    );
  } catch {
    return false;
  }
}

/** Renderer URLs are restricted to the packaged file or the configured dev origin. */
export function isTrustedRendererUrl(
  value: unknown,
  configuredDevUrl = "http://localhost:5173",
  packagedRoot?: string,
): boolean {
  if (typeof value !== "string" || value.length === 0) return false;
  try {
    const actual = new URL(value);
    if (actual.protocol === "file:") {
      if (!packagedRoot) return true;
      const root = new URL(`file://${packagedRoot.replaceAll("\\", "/").replace(/\/$/, "")}/`);
      return actual.pathname.startsWith(root.pathname);
    }
    const expected = new URL(configuredDevUrl);
    return (actual.protocol === "http:" || actual.protocol === "https:") && actual.origin === expected.origin;
  } catch {
    return false;
  }
}

export function normalizeAchievementPayload(value: unknown): ValidAchievementPayload | null {
  if (!value || typeof value !== "object") return null;
  const payload = value as { id?: unknown; api?: unknown };
  const id = boundedString(payload.id, MAX_ACHIEVEMENT_FIELD_LENGTH);
  const api = boundedString(payload.api, MAX_ACHIEVEMENT_FIELD_LENGTH);
  if (!id || !api || !achievementField.test(id) || !achievementField.test(api)) return null;
  return { id, api };
}

export function normalizeCrashPayload(value: unknown, now = Date.now()): ValidCrashPayload | null {
  if (!value || typeof value !== "object") return null;
  const payload = value as { at?: unknown; message?: unknown; stack?: unknown; path?: unknown };
  const message = boundedString(payload.message, MAX_CRASH_MESSAGE_LENGTH) ?? "unknown";
  const stack = payload.stack === undefined ? undefined : boundedString(payload.stack, MAX_CRASH_STACK_LENGTH);
  const path = payload.path === undefined ? undefined : boundedString(payload.path, MAX_CRASH_PATH_LENGTH);
  if (payload.stack !== undefined && stack === undefined) return null;
  if (payload.path !== undefined && path === undefined) return null;
  const at = typeof payload.at === "number" && Number.isFinite(payload.at) && payload.at >= 0 ? payload.at : now;
  return {
    at,
    message,
    ...(stack === undefined ? {} : { stack }),
    ...(path === undefined ? {} : { path }),
  };
}
