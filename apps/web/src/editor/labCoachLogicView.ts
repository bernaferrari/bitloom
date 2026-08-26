export function labCoachFlagAttr(on: boolean): "1" | "0" {
  return on ? "1" : "0";
}

export function labCoachGrayTitle(title: string | undefined): string {
  return title || "Gray";
}

export function labCoachIndexLabel(index: number): string {
  return `n=${index}`;
}

export function labCoachChipOn(on: boolean): string {
  return on ? "cs-chip cs-chip--xs cs-chip--on" : "cs-chip cs-chip--xs";
}

export function labCoachHasFlips(flipped: readonly unknown[]): boolean {
  return flipped.length > 0;
}

export function labCoachPinLabel(name: string, value: unknown): string {
  return `${name}=${value}`;
}

export function labCoachBoolBit(on: boolean): 0 | 1 {
  return on ? 1 : 0;
}

export function labCoachMajTitle(title: string | undefined): string {
  return title || "Majority";
}

export function labCoachMajSop(sop: string | undefined): string {
  return sop || "AB+AC+BC";
}

export function labCoachMajTermLabel(expr: string, on: boolean): string {
  return on ? `${expr}·ON` : expr;
}

export function labCoachMajRowKey(r: { a: unknown; b: unknown; c: unknown }): string {
  return `${r.a}${r.b}${r.c}`;
}

export function labCoachMajRowLabel(r: { a: unknown; b: unknown; c: unknown; y: unknown }): string {
  return `${r.a}${r.b}${r.c}→${r.y}`;
}

export function labCoachBitFlipNote(template: string, bit: string): string {
  return template.replace("{bit}", bit.toUpperCase());
}
