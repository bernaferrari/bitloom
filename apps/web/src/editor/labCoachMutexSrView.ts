export function labCoachPriY(y1: 0 | 1 | string, y0: 0 | 1 | string): string {
  return `Y=${y1}${y0}`;
}

export function labCoachPriV(v: 0 | 1 | string): string {
  return `V=${v}`;
}

export function labCoachPriRow(r: {
  a: 0 | 1 | string;
  b: 0 | 1 | string;
  y1: 0 | 1 | string;
  y0: 0 | 1 | string;
  v: 0 | 1 | string;
}): string {
  return `AB=${r.a}${r.b} → Y${r.y1}${r.y0} V${r.v}`;
}

export function labCoachPriRowKey(a: 0 | 1 | string, b: 0 | 1 | string): string {
  return `${a}${b}`;
}

export function labCoachPriBothNote(): string {
  return "Both request — A still wins";
}

export function labCoachChipOn(on: boolean): string {
  return on ? "cs-chip cs-chip--xs cs-chip--on" : "cs-chip cs-chip--xs";
}

export function labCoachSrQLabel(q: unknown): string {
  return `Q=${String(q)}`;
}

export function labCoachSrQbLabel(qb: unknown): string {
  return `Qb=${String(qb)}`;
}

export function labCoachSrIllegal(mode: string): boolean {
  return mode === "illegal";
}

export function labCoachSrForce11Note(): string {
  return "Illegal S=R=1";
}

export function labCoachJkQPlus(qNext: unknown): string {
  return `Q+=${qNext}`;
}

export function labCoachToggleBit(v: 0 | 1): 0 | 1 {
  return v ? 0 : 1;
}

export function labCoachPinLabel(name: string, value: unknown): string {
  return `${name}=${value}`;
}

export function labCoachPriBothInputs(): { a: 1; b: 1 } {
  return { a: 1, b: 1 };
}

export function labCoachSrSetPins(): { s: 1; r: 0 } {
  return { s: 1, r: 0 };
}

export function labCoachSrResetPins(): { s: 0; r: 1 } {
  return { s: 0, r: 1 };
}

export function labCoachSrHoldPins(): { s: 0; r: 0 } {
  return { s: 0, r: 0 };
}

export function labCoachSrForce11Pins(): { s: 1; r: 1 } {
  return { s: 1, r: 1 };
}

export function labCoachJkArmPins(): { j: 1; k: 1 } {
  return { j: 1, k: 1 };
}
