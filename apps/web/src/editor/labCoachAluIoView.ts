export function labCoachFlagAttr(on: boolean): "1" | "0" {
  return on ? "1" : "0";
}

export function labCoachRfLastOp(wrote: boolean, sel: number): string {
  return wrote ? `wrote slot ${sel}` : "held";
}

export function labCoachToggleBit(v: 0 | 1): 0 | 1 {
  return v ? 0 : 1;
}

export function muxPathLabel(s: 0 | 1 | boolean): "B path" | "A path" {
  return s ? "B path" : "A path";
}

export function muxLaneOn(s: 0 | 1 | boolean, lane: "A" | "B"): boolean {
  return lane === "B" ? !!s : !s;
}

export function addCompareKind(mode: string): "EQ" | "GT" | null {
  if (mode === "eq") return "EQ";
  if (mode === "gt") return "GT";
  return null;
}

export function isAddCompareMode(mode: string): boolean {
  return mode === "eq" || mode === "gt";
}

export function isAddArithMode(mode: string): boolean {
  return mode === "half" || mode === "full";
}

export function decodeCostKey(
  cost: string,
): "coach.decodeCost.low" | "coach.decodeCost.high" | "coach.decodeCost.mid" {
  if (cost === "low") return "coach.decodeCost.low";
  if (cost === "high") return "coach.decodeCost.high";
  return "coach.decodeCost.mid";
}

export function uopNounKey(count: number): "coach.isa.uop" | "coach.isa.uops" {
  return count === 1 ? "coach.isa.uop" : "coach.isa.uops";
}

export function labCoachPinLabel(name: string, value: unknown): string {
  return `${name}=${value}`;
}

export function labCoachLaneClass(on: boolean): string {
  return on ? "cs-chip cs-chip--xs cs-chip--on" : "cs-chip cs-chip--xs";
}

export function muxProvePins(): { a: 0; b: 1; s: 0 } {
  return { a: 0, b: 1, s: 0 };
}

export function muxProveNote(): string {
  return "S=0 → Y must follow A (0), ignore B";
}

export function addMatchPins(): { a: 1; b: 1 } {
  return { a: 1, b: 1 };
}

export function addCompareTitle(title: string, y: unknown): string {
  return `${title} Y=${y}`;
}

export function addArithTitle(title: string, sum: unknown, cout: unknown): string {
  return `${title} S=${sum} C=${cout}`;
}

export function isaHeading(section: string, title: string): string {
  return `${section} · ${title}`;
}

export function isFullAddMode(mode: string): boolean {
  return mode === "full";
}
