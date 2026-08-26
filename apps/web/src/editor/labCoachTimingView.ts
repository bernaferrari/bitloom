export function labCoachPinLabel(name: string, value: unknown): string {
  return `${name}=${value}`;
}

export function labCoachDelayMark(pt: { t: unknown; label: string; y: unknown }): string {
  return `t=${pt.t} ${pt.label} Y=${pt.y}`;
}

export function labCoachVoltTitle(title: string | undefined): string {
  return title || "Levels";
}

export function labCoachVinVolts(v: number): string {
  return `Vin=${v.toFixed(2)}V`;
}

export function labCoachNmlVolts(nml: unknown): string {
  return `NML ${nml}V`;
}

export function labCoachNmhVolts(nmh: unknown): string {
  return `NMH ${nmh}V`;
}

export function labCoachComposeOkAttr(ok: boolean): "1" | "0" {
  return ok ? "1" : "0";
}

export function labCoachComposeState(ok: boolean): "ok" | "warn" {
  return ok ? "ok" : "warn";
}

export function labCoachVoltProbeNote(template: string, v: unknown, note: string): string {
  return template.replace("{v}", String(v)).replace("{note}", note);
}

export function labCoachClaDepth(depth: unknown): string {
  return `CLA depth ~${depth}`;
}

export function labCoachClaBitLabel(b: { i: unknown; sum: unknown; cOut: unknown }): string {
  return `[${b.i}] s${b.sum} c${b.cOut}`;
}

export function labCoachVoltProbeLabel(v: unknown, cls: string): string {
  return `${v}V ${cls}`;
}

export function labCoachComposeChip(compose: string, state: string): string {
  return `${compose} ${state}`;
}
