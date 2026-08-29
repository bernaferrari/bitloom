export function labCoachFsmActiveAttr(active: boolean): "1" | "0" {
  return active ? "1" : "0";
}

export function labCoachFsmNodeLabel(label: string, out: string | undefined): string {
  return out ? `${label}·${out}` : label;
}

export function labCoachFsmInputPin(machine: string): "T" | "A" {
  return machine === "toggle" ? "T" : "A";
}

export function labCoachFsmToggleInput(v: "0" | "1"): "0" | "1" {
  return v === "0" ? "1" : "0";
}

export function labCoachFsmResetNote(): string {
  return "FSM reset";
}

export function labCoachFsmTraceLine(prev: string, inp: string, next: string, y: string): string {
  return `${prev}/A=${inp}→${next} Y=${y}`;
}

export function labCoachCacheHitMiss(hit: boolean): "HIT" | "MISS" {
  return hit ? "HIT" : "MISS";
}

export function labCoachCacheLineLabel(
  index: number,
  valid: boolean,
  tag: number | null | undefined,
): string {
  return valid ? `L${index}:t${tag}` : `L${index}:inv`;
}

export function labCoachCacheMissPct(missRate: number): string {
  return `${(missRate * 100).toFixed(0)}%`;
}

export function labCoachFsmIsMealy(machine: string): boolean {
  return machine === "seq10";
}

export function labCoachFsmTraceTail(trace: readonly string[], n = 4): string {
  return trace.slice(-n).join(" · ");
}

export function labCoachCacheAmatLabel(amat: number | string): string {
  return `AMAT ${amat}`;
}

export function labCoachPipeHeading(section: string, title: string): string {
  return `${section} · ${title}`;
}

export function labCoachCpiLabel(cpi: unknown): string {
  return `CPI ${cpi}`;
}

export function labCoachStageChipClass(bubble: boolean | undefined): string {
  return bubble ? "cs-chip cs-chip--xs cs-chip--warn" : "cs-chip cs-chip--xs";
}

export function labCoachStageCellLabel(name: string, cell: string): string {
  return `${name}:${cell}`;
}

export function labCoachBitsTitle(title: string | undefined): string {
  return title || "Bits";
}

export function labCoachBitsUnsigned(value: unknown): string {
  return `u=${value}`;
}

export function labCoachBitsSigned(value: unknown): string {
  return `s=${value}`;
}

export function labCoachBitsBin(bin: string): string {
  return `b${bin}`;
}

export function labCoachMsbAttr(index: number): "1" | "0" {
  return index === 0 ? "1" : "0";
}

export function labCoachBitChipClass(index: number): string {
  return index === 0 ? "cs-chip cs-chip--xs cs-chip--warn" : "cs-chip cs-chip--xs";
}
