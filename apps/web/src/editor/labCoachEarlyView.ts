export function labCoachPipeStageCell(stage: {
  bubble?: boolean;
  inst?: string;
  forwardFrom?: string;
}): string {
  const body = stage.bubble ? "bubble" : stage.inst || "·";
  return stage.forwardFrom ? `${body} ←${stage.forwardFrom}` : body;
}

export function labCoachKmapSop(sop: string | undefined): string {
  return sop || "SOP?";
}

export function labCoachBitsWrapLabel(): string {
  return "+1 wrap";
}

export function labCoachPipeBubbleAttr(bubble: boolean | undefined): "1" | "0" {
  return bubble ? "1" : "0";
}

export function labCoachChipOn(on: boolean): string {
  return on ? "cs-chip cs-chip--xs cs-chip--on" : "cs-chip cs-chip--xs";
}

export function labCoachKmapTitle(title: string | undefined): string {
  return title || "K-map";
}

export function labCoachCmosTitle(title: string | undefined): string {
  return title || "CMOS INV · levels";
}

export function labCoachFetLabel(on: boolean): "ON" | "off" {
  return on ? "ON" : "off";
}

export function labCoachKmapCellValue(on: boolean): "1" | "0" {
  return on ? "1" : "0";
}

export function labCoachCoveredLabel(): string {
  return "covered";
}

export function labCoachKmapGroupLabel(term: string, size: number): string {
  return `${term} (${size})`;
}

export function labCoachHasGroups(count: number): boolean {
  return count > 0;
}

export function labCoachYLogic(y: unknown): string {
  return `Y=${y}`;
}

export function labCoachVinLabel(label: string): string {
  return `Vin ${label}`;
}

export function labCoachVoutLabel(label: string): string {
  return `Vout ${label}`;
}

export function labCoachRegionIn(region: string): string {
  return `in:${region}`;
}

export function labCoachRegionOut(region: string): string {
  return `out:${region}`;
}

export function labCoachNmlLabel(value: unknown): string {
  return `NML ${value}`;
}

export function labCoachNmhLabel(value: unknown): string {
  return `NMH ${value}`;
}

export function labCoachPmosChip(onLabel: string): string {
  return `P ${onLabel}`;
}

export function labCoachNmosChip(onLabel: string): string {
  return `N ${onLabel}`;
}

export function labCoachVinSelected(current: unknown, preset: unknown): boolean {
  return current === preset;
}
