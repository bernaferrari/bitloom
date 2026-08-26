export function labCoachRomY(y: unknown): string {
  return `Y=${y}`;
}

export function labCoachRomCellLabel(ab: string, y: unknown): string {
  return `${ab}→${y}`;
}

export function labCoachRomLutNote(template: string, addr: string): string {
  return template.replace("{addr}", addr);
}

export function labCoachChipOn(on: boolean): string {
  return on ? "cs-chip cs-chip--xs cs-chip--on" : "cs-chip cs-chip--xs";
}

export function labCoachToggleBit(v: 0 | 1): 0 | 1 {
  return v ? 0 : 1;
}

export function labCoachPinLabel(name: string, value: unknown): string {
  return `${name}=${value}`;
}

export function labCoachRingBitLabel(index: number, bit: 0 | 1): string {
  return `Q${index}=${bit}`;
}

export function labCoachIsShiftMode(mode: string): boolean {
  return mode === "shift";
}
