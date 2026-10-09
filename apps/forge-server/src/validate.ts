/* Input validation and sanitisation. Everything that crosses the wire goes through here. */

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message?: string,
  ) {
    super(message ?? code);
  }
}

export const bad = (code: string, message?: string) => new HttpError(400, code, message);

/** Device ids are bearer secrets for cloud saves: require something long and random-looking (a UUID is ideal). */
const DEVICE_RE = /^[A-Za-z0-9_-]{32,64}$/;
/** Order ids come from the game's ORDERS table (e.g. "xor", "half-add"). */
const ORDER_RE = /^[A-Za-z0-9_.-]{1,48}$/;
const BLUEPRINT_ID_RE = /^[A-Za-z0-9_-]{8,32}$/;

export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function device(v: unknown): string {
  // Accept the canonical UUID form too (hyphens are already allowed by DEVICE_RE).
  if (typeof v !== "string" || !DEVICE_RE.test(v))
    throw bad("bad_device", "device must be 32-64 chars of [A-Za-z0-9_-] (use a random UUID)");
  return v;
}

export function orderId(v: unknown): string {
  if (typeof v !== "string" || !ORDER_RE.test(v))
    throw bad("bad_order", "order must be 1-48 chars of [A-Za-z0-9_.-]");
  return v;
}

export function blueprintId(v: unknown): string {
  if (typeof v !== "string" || !BLUEPRINT_ID_RE.test(v)) throw new HttpError(404, "not_found");
  return v;
}

export function int(v: unknown, field: string, min: number, max: number): number {
  if (typeof v !== "number" || !Number.isInteger(v) || v < min || v > max)
    throw bad(`bad_${field}`, `${field} must be an integer in [${min}, ${max}]`);
  return v;
}

/**
 * Make user text safe to show anywhere: Unicode-normalised, no control / bidi-override / zero-width
 * characters, no angle brackets, collapsed whitespace, clipped to `max` code points.
 * Returns "" when nothing printable is left.
 */
export function cleanText(v: unknown, max: number, multiline = false): string {
  if (typeof v !== "string") return "";
  let s = v.normalize("NFKC");
  // C0/C1 controls (keep \n when multiline), bidi controls, zero-width chars, BOM, angle brackets.
  // oxlint-disable-next-line no-control-regex -- stripping control characters is the point
  s = s.replace(
    /[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF<>]/g,
    "",
  );
  if (multiline) {
    s = s
      .split("\n")
      .map((l) => l.replace(/\s+/g, " ").trim())
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  } else {
    s = s.replace(/\s+/g, " ").trim();
  }
  const cps = Array.from(s);
  return cps.length > max ? cps.slice(0, max).join("").trim() : s;
}

export const displayName = (v: unknown) => cleanText(v, 24);

/* ---------- Circuits (the game's Circuit type, validated structurally) ---------- */

export interface CircuitStats {
  circuits: number;
  parts: number;
  wires: number;
  chips: number;
}

const MAX_CIRCUITS = 64;
const MAX_ID = 64;

function str(v: unknown, field: string, max = MAX_ID): string {
  if (typeof v !== "string" || v.length === 0 || v.length > max)
    throw bad("bad_circuits", `${field} must be a string of 1-${max} chars`);
  return v;
}

function num(v: unknown, field: string): number {
  if (typeof v !== "number" || !Number.isFinite(v) || Math.abs(v) > 1e6)
    throw bad("bad_circuits", `${field} must be a finite number`);
  return v;
}

function pinRef(v: unknown, field: string) {
  if (!isRecord(v)) throw bad("bad_circuits", `${field} must be a pin ref`);
  str(v.part, `${field}.part`);
  str(v.pin, `${field}.pin`);
}

/**
 * Structural check of `Record<string, Circuit>` plus limits. Unknown extra fields are tolerated
 * (the client evolves faster than the server); the total JSON size limit bounds them.
 */
export function circuits(
  v: unknown,
  root: unknown,
  maxParts: number,
): { root: string; stats: CircuitStats } {
  if (!isRecord(v)) throw bad("bad_circuits", "circuits must be an object keyed by circuit id");
  const ids = Object.keys(v);
  if (ids.length === 0 || ids.length > MAX_CIRCUITS)
    throw bad("bad_circuits", `1-${MAX_CIRCUITS} circuits required`);
  const rootId = str(root, "root");
  if (!Object.hasOwn(v, rootId)) throw bad("bad_root", "root must be one of the circuit ids");
  const stats: CircuitStats = { circuits: ids.length, parts: 0, wires: 0, chips: 0 };
  for (const id of ids) {
    str(id, "circuit id");
    const c = v[id];
    if (!isRecord(c)) throw bad("bad_circuits", `circuit ${id} must be an object`);
    if (c.id !== id) throw bad("bad_circuits", `circuit ${id} has mismatched id`);
    str(c.name, `circuit ${id}.name`, 120);
    if (!Array.isArray(c.parts) || !Array.isArray(c.wires))
      throw bad("bad_circuits", `circuit ${id} needs parts[] and wires[]`);
    if (c.notes !== undefined && !Array.isArray(c.notes))
      throw bad("bad_circuits", `circuit ${id}.notes must be an array`);
    if (c.isChip === true) stats.chips++;
    for (const p of c.parts) {
      if (!isRecord(p)) throw bad("bad_circuits", "part must be an object");
      str(p.id, "part.id");
      str(p.kind, "part.kind");
      num(p.x, "part.x");
      num(p.y, "part.y");
      if (p.props !== undefined && !isRecord(p.props))
        throw bad("bad_circuits", "part.props must be an object");
      if (p.kind === "chip" && isRecord(p.props) && !Object.hasOwn(v, String(p.props.circuit))) {
        throw bad(
          "bad_circuits",
          `chip part ${String(p.id)} references a circuit that is not included`,
        );
      }
    }
    for (const w of c.wires) {
      if (!isRecord(w)) throw bad("bad_circuits", "wire must be an object");
      str(w.id, "wire.id");
      pinRef(w.from, "wire.from");
      pinRef(w.to, "wire.to");
    }
    stats.parts += c.parts.length;
    stats.wires += c.wires.length;
    if (stats.parts > maxParts)
      throw new HttpError(413, "too_many_parts", `at most ${maxParts} parts in total`);
    if (stats.wires > maxParts * 4)
      throw new HttpError(413, "too_many_wires", `at most ${maxParts * 4} wires in total`);
  }
  return { root: rootId, stats };
}
