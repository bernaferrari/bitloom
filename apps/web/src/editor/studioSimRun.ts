export type ScaffoldSimDecision = { kind: "run" } | { kind: "pause"; announce: boolean };

export function scaffoldSimDecision(input: {
  blueprintMode: boolean;
  scaffold: string | undefined;
  allowSim: boolean;
}): ScaffoldSimDecision {
  if (input.blueprintMode || input.scaffold === "blueprint" || !input.allowSim) {
    // Blueprint / closed-tool scaffold: no live sim assistance
    const announce = !input.allowSim && !!input.scaffold && input.scaffold !== "living";
    return { kind: "pause", announce };
  }
  return { kind: "run" };
}

export function isPackedBusInput(typeId: string): boolean {
  return /^C-BUS(1|4|8)-INPUT$/.test(typeId);
}

export function nextPackedInputBits(bits: readonly string[]): string[] {
  const nextBits = [...bits];
  for (let index = nextBits.length - 1; index >= 0; index--) {
    if (nextBits[index] === "0") {
      nextBits[index] = "1";
      break;
    }
    nextBits[index] = "0";
  }
  return nextBits;
}

export function nextScalarDrive(cur: string): "0" | "1" {
  return cur === "0" ? "1" : "0";
}

export function studioSimRequiresExplanation(typeId: string): boolean {
  return typeId === "C-DFF" || typeId === "C-RAM8";
}

export function ercAnalyzeInline(componentCount: number, wireCount: number): boolean {
  return componentCount + wireCount < 500;
}

export function seedDemoNotId(
  components: readonly { id: string; typeId: string }[],
): string | undefined {
  return components.find((component) => component.typeId === "C-NOT")?.id;
}

export function clockNextPhase(phase: string): "0" | "1" {
  return phase === "0" ? "1" : "0";
}

export function ercDiagnosticsPath(
  componentCount: number,
  wireCount: number,
  hasWorker: boolean,
): "inline" | "worker" | "fallback" {
  if (ercAnalyzeInline(componentCount, wireCount)) return "inline";
  return hasWorker ? "worker" : "fallback";
}

export function planInputDriveToggle(
  input: Readonly<{
    packed: { id: string; typeId: string; name: string } | undefined;
    currentDrive: string;
  }>,
): { kind: "packed"; id: string; name: string } | { kind: "scalar"; next: "0" | "1" } {
  if (input.packed) return { kind: "packed", id: input.packed.id, name: input.packed.name };
  return { kind: "scalar", next: nextScalarDrive(input.currentDrive) };
}

export function speakerRiseFromValues(
  values: Record<string, string | number | undefined>,
  speakers: readonly { id: string; label?: string }[],
  prev: Map<string, string>,
): boolean {
  let rise = false;
  for (const speaker of speakers) {
    // instrument node naming follows `${id}:a` or label patterns used by probes
    const keys = Object.keys(values).filter(
      (key) => key.includes(speaker.id) || (speaker.label && key.includes(speaker.label)),
    );
    let value = "0";
    for (const key of keys) {
      const raw = values[key];
      if (raw === 1 || raw === "1") {
        value = "1";
        break;
      }
    }
    // also check plain pin maps from sim stats
    const previous = prev.get(speaker.id) ?? "0";
    if (previous !== "1" && value === "1") rise = true;
    prev.set(speaker.id, value);
  }
  return rise;
}
