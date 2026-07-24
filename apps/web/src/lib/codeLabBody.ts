/**
 * CODE-block body validators for living width / PLA / mutex labs.
 * Kept free of missions↔firstHour cycles so checkMission can fail-fast.
 */

export function normalizeCodeBody(code: string | undefined | null): string {
  if (!code) return "";
  return code
    .toLowerCase()
    .replace(/&&/g, " and ")
    .replace(/\|\|/g, " or ")
    .replace(/~/g, " not ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Majority Y = AB + AC + BC (Starlark or gate-ish text). */
export function plaSopBodyOk(code: string | undefined | null): boolean {
  const n = normalizeCodeBody(code);
  if (!n) return false;
  const hasAB = n.includes("a and b") || /a\s*&\s*b/.test(n);
  const hasAC = n.includes("a and c") || /a\s*&\s*c/.test(n);
  const hasBC = n.includes("b and c") || /b\s*&\s*c/.test(n);
  const hasOr = n.includes(" or ") || n.includes("|");
  return hasAB && hasAC && hasBC && hasOr;
}

/** One-hot SAFE over G,Y,R. */
export function mutexLightBodyOk(code: string | undefined | null): boolean {
  const n = normalizeCodeBody(code);
  if (!n || !n.includes("safe")) return false;
  // mentions all three lamps and some exclusivity / or-of-terms shape
  const hasG = /\bg\b/.test(n);
  const hasY = /\by\b/.test(n);
  const hasR = /\br\b/.test(n);
  const hasOr = n.includes(" or ") || n.includes("|");
  const hasNot = n.includes("not ") || n.includes("~") || n.includes("!");
  return hasG && hasY && hasR && hasOr && hasNot;
}

/** 2-bit ripple / full-add style CODE. */
export function add2BodyOk(code: string | undefined | null): boolean {
  const n = normalizeCodeBody(code);
  if (!n) return false;
  const hasS0 = n.includes("s0");
  const hasS1 = n.includes("s1");
  const hasCout = n.includes("cout") || n.includes("c_out") || n.includes("carry");
  const hasXor = n.includes("^") || n.includes(" xor ");
  const hasAnd = n.includes(" and ") || n.includes("&");
  return hasS0 && hasS1 && hasCout && (hasXor || hasAnd);
}

/** Width ALU: OP selects between two ops on vectors. */
export function aluWidthBodyOk(code: string | undefined | null): boolean {
  const n = normalizeCodeBody(code);
  if (!n) return false;
  const hasOp = n.includes("op");
  const hasXor = n.includes("^") || n.includes(" xor ");
  const hasOr = n.includes(" or ") || n.includes("|");
  const hasY = n.includes("y") || n.includes("out");
  return hasOp && hasXor && hasOr && hasY;
}

/** Width adder CODE. */
export function addWidthBodyOk(code: string | undefined | null): boolean {
  const n = normalizeCodeBody(code);
  if (!n) return false;
  const hasSum = n.includes("s0") || n.includes("sum") || n.includes("s[");
  const hasCout = n.includes("cout") || n.includes("carry");
  const hasXor = n.includes("^") || n.includes(" xor ");
  return hasSum && hasCout && hasXor;
}

export function codeBlockSource(
  components: { typeId: string; code?: string }[],
): string | undefined {
  const c = components.find((x) => x.typeId === "C-CODE");
  return c?.code;
}
