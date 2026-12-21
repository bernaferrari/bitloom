/**
 * How thick a conductor looks, from its capacity alone (never its value).
 * A 1-bit wire is a single line; a bus is a visibly thicker cable in four clear tiers
 * (2–4, 5–8, 9–16, 17+ bits), so a 3-bit cable, a byte and a 32-bit word are told apart at a glance.
 * `tier` (0…6, log2) is kept for the spatial views, whose terminals scale with it.
 */
export const WIRE_STROKE = 2;
/** Precision weights: a 1-bit wire is 2 px beside 1.25 px part outlines; cables step up clearly from there. */
const CABLE_STROKES = [4.2, 5.2, 6.4, 7.6] as const;

/** Small cables at or below this many bits can be drawn as one strand per bit (a ribbon cable). */
export const RIBBON_MAX_BITS = 8;

export function cableTier(bits: number): 0 | 1 | 2 | 3 | 4 {
  return bits <= 1 ? 0 : bits <= 4 ? 1 : bits <= 8 ? 2 : bits <= 16 ? 3 : 4;
}

export function busAppearance(bits: number) {
  const count = Number.isFinite(bits) ? Math.max(1, Math.trunc(bits)) : 1;
  const tier = count <= 1 ? 0 : Math.min(6, Math.ceil(Math.log2(count)));
  const cable = cableTier(count);
  return {
    bits: count,
    tier,
    cable,
    label: String(count),
    stroke: cable ? CABLE_STROKES[cable - 1]! : WIRE_STROKE,
    terminalFraction: tier ? .7 + tier * .05 : .6,
  };
}

/**
 * Screen pixels per strand needed before a cable is drawn as separate strands. Below it, the cable is
 * one solid blue line and its value appears on hover or selection instead.
 */
export const RIBBON_MIN_STRAND_PX = 1.8;
/** The blue sheath around the strands, in world px on each side. */
export const RIBBON_SHEATH = 0.55;

/** World px between neighbouring strands of a ribbon cable. */
export function ribbonPitch(bits: number) {
  return (busAppearance(bits).stroke - RIBBON_SHEATH * 2) / Math.max(1, bits);
}

export function ribbonVisible(bits: number, zoom: number) {
  if (bits <= 1 || bits > RIBBON_MAX_BITS) return false;
  return ribbonPitch(bits) * zoom >= RIBBON_MIN_STRAND_PX;
}

/** Shared by the Canvas wire and the SVG lead inside a gate. */
export function schematicWireWidth(bits: number, zoom: number) {
  if (ribbonVisible(bits, zoom)) return busAppearance(bits).stroke;
  const ink = WIRE_STROKE + 0.44 * cableTier(bits);
  return Math.min(ink, (bits > 1 ? 4 : 2) / zoom);
}

// Ribbon expansion depends on bit count. Wider buses share two weights.
export function leadToken(bits: number) {
  return `--gate-lead-${bits <= RIBBON_MAX_BITS ? bits : bits <= 16 ? 16 : 32}`;
}

/** Compact value of a bus for a hover or selection pill: "200 · 0xC8". */
export function busValueText(v: number, u: number, bits: number) {
  const all = bits >= 32 ? 0xffffffff : 2 ** bits - 1;
  if (u) return (u >>> 0) === all ? "X" : "?";
  const hex = (v >>> 0).toString(16).toUpperCase().padStart(Math.ceil(bits / 4), "0");
  // Small words read best as their bits; wider ones as hex.
  return bits <= 4 ? `${v >>> 0} · ${(v >>> 0).toString(2).padStart(bits, "0")}` : `${v >>> 0} · 0x${hex}`;
}
