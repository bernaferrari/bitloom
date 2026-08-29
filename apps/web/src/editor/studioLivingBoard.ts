import { isLivingEmitterType, type LivingEmitter } from "../lib/livingDevice";

const NON_GATE = new Set([
  "C-INPUT",
  "C-OUTPUT",
  "C-NOTE",
  "C-LABEL",
  "C-CONTRACT",
  "C-SUBCIRCUIT",
]);

export function livingEmittersFromComponents(
  comps: readonly { id: string | number; typeId: string; x: number; y: number }[],
  pinMap: Record<string, string>,
): LivingEmitter[] {
  const out: LivingEmitter[] = [];
  for (const c of comps) {
    if (!isLivingEmitterType(c.typeId)) continue;
    const nodeKey =
      pinMap[`${c.id}.a`] ??
      pinMap[`${c.id}.A`] ??
      pinMap[`${c.id}.in`] ??
      pinMap[`${c.id}.y`] ??
      undefined;
    const emitter: LivingEmitter = {
      id: String(c.id),
      typeId: c.typeId,
      x: Number(c.x) || 0,
      y: Number(c.y) || 0,
    };
    if (nodeKey !== undefined) emitter.nodeKey = nodeKey;
    out.push(emitter);
  }
  return out;
}

export function livingBoardSealedChips(comps: readonly { typeId: string }[]): number {
  return comps.filter((c) => c.typeId === "C-SUBCIRCUIT").length;
}

export function livingBoardGateCount(comps: readonly { typeId: string }[]): number {
  return comps.filter((c) => !isLivingEmitterType(c.typeId) && !NON_GATE.has(c.typeId)).length;
}

export function packedValuesAsStrings(
  packed: Record<string, { bits: readonly string[] }>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(packed).map(([node, value]) => [node, value.bits.join("")]),
  );
}

export function showFullRailChromeDecision(input: {
  focusChrome: boolean;
  mode: "auto" | "full" | "compact";
  certDone: number;
  hasPrimaryAssembleCoach: boolean;
  certificationComplete: boolean;
}): boolean {
  // Foundry focus mode — cull syllabus chrome (Shenzhen calm canvas)
  if (input.focusChrome) return false;
  if (input.mode === "full") return true;
  if (input.mode === "compact") return false;
  // Auto: hide syllabus/spine noise on primary coach beats and very early cert.
  if (input.hasPrimaryAssembleCoach) return false;
  if (input.certificationComplete) return true;
  if (input.certDone >= 5) return true;
  return input.certDone >= 3;
}
