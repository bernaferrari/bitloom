import {
  clockTreeSegments,
  edgeKind,
  stampChainSegments,
  stampRowOrigins,
} from "../lib/foundryFloor";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function subcircuitModuleBounds(
  existing: readonly { typeId: string; x: number; y: number }[],
): { minX: number; minY: number; maxX: number; maxY: number } | null {
  const modules = existing.filter((c) => String(c.typeId) === "C-SUBCIRCUIT");
  if (!modules.length) return null;
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const c of modules) {
    const x = Number(c.x) || 0;
    const y = Number(c.y) || 0;
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x + 120);
    maxY = Math.max(maxY, y + 80);
  }
  return { minX, minY, maxX, maxY };
}

export function stampStatusKind(placed: number, need: number): "need-fold" | "done" | "partial" {
  if (placed <= 0) return "need-fold";
  if (placed >= need) return "done";
  return "partial";
}

export function shouldArmWireAfterStamp(placed: number, need: number): boolean {
  return placed > 0 && placed >= need;
}

export function planStampWidthModules(input: {
  canMutate: boolean;
  module: { id: string; ref?: string; name: string } | undefined;
  need: number;
  existing: readonly { typeId: string; x: number; y: number }[];
  snap: (pt: { x: number; y: number }) => { x: number; y: number };
  grid: number;
}): {
  kind: "no-board" | "need-fold" | "place";
  origins: { x: number; y: number }[];
  placement: { typeId: string; x: number; y: number; label: string; refCircuitId: string }[];
  placed: number;
  need: number;
  moduleId?: string;
  moduleName?: string;
  armWire: boolean;
} {
  if (!input.canMutate) {
    return {
      kind: "no-board",
      origins: [],
      placement: [],
      placed: 0,
      need: input.need,
      armWire: false,
    };
  }
  if (!input.module?.ref) {
    return {
      kind: "need-fold",
      origins: [],
      placement: [],
      placed: 0,
      need: input.need,
      armWire: false,
    };
  }
  const origins = stampRowOrigins({
    count: Math.max(1, input.need),
    moduleBounds: subcircuitModuleBounds(input.existing),
    pitch: 140,
    grid: input.grid,
  });
  const placement = origins.map((origin) => ({
    typeId: "C-SUBCIRCUIT",
    ...input.snap(origin),
    label: input.module!.name,
    refCircuitId: input.module!.ref!,
  }));
  return {
    kind: "place",
    origins,
    placement,
    placed: placement.length,
    need: input.need,
    moduleId: input.module.id,
    moduleName: input.module.name,
    armWire: shouldArmWireAfterStamp(placement.length, input.need),
  };
}

export function stampStatusMessage(
  kind: ReturnType<typeof stampStatusKind>,
  locale: LocaleId,
  placed: number,
  need: number,
  name: string,
): string {
  if (kind === "need-fold") return t("status.stampNeedFold", locale);
  if (kind === "done") {
    return t("status.stampDone", locale).replace("{n}", String(placed)).replace("{name}", name);
  }
  return t("status.stampPartial", locale)
    .replace("{n}", String(placed))
    .replace("{need}", String(need))
    .replace("{name}", name);
}

export function chainModuleInputs(
  components: readonly { id: string; typeId: string; x: number; y: number }[],
): { id: string; x: number; y: number }[] {
  return components
    .filter((c) => String(c.typeId) === "C-SUBCIRCUIT")
    .map((c) => ({
      id: String(c.id),
      x: Number(c.x) || 0,
      y: Number(c.y) || 0,
    }))
    .sort((a, b) => a.x - b.x || a.y - b.y);
}

export function placementWiresFromSegments(
  segs: readonly ({ x: number; y: number }[] | null | undefined)[],
  layerId: string,
): { points: { x: number; y: number }[]; layerId: string }[] {
  return segs
    .filter((points): points is { x: number; y: number }[] => !!points && points.length >= 2)
    .map((points) => ({ points, layerId }));
}

export function planChainWidthModules(input: {
  hasBoard: boolean;
  components: readonly { id: string; typeId: string; x: number; y: number }[];
  layerId: string;
}): {
  kind: "no-board" | "need-stamps" | "chain";
  segs: { x: number; y: number }[][];
  wires: { points: { x: number; y: number }[]; layerId: string }[];
  links: number;
  armWire: boolean;
} {
  if (!input.hasBoard) {
    return { kind: "no-board", segs: [], wires: [], links: 0, armWire: false };
  }
  const modules = chainModuleInputs(input.components);
  if (modules.length < 2) {
    return { kind: "need-stamps", segs: [], wires: [], links: 0, armWire: false };
  }
  const segs = stampChainSegments(modules);
  const wires = placementWiresFromSegments(segs, input.layerId);
  return { kind: "chain", segs, wires, links: wires.length, armWire: wires.length > 0 };
}

export function planClockTree(input: {
  canMutate: boolean;
  components: readonly { typeId: string; x: number; y: number }[];
  layerId: string;
}): {
  kind: "empty" | "done";
  segs: { x: number; y: number }[][];
  wires: { points: { x: number; y: number }[]; layerId: string }[];
  links: number;
  armEdge: boolean;
} {
  if (!input.canMutate) {
    return { kind: "empty", segs: [], wires: [], links: 0, armEdge: false };
  }
  const segs = clockTreeSegments(
    input.components.map((c) => ({
      typeId: String(c.typeId),
      x: Number(c.x) || 0,
      y: Number(c.y) || 0,
    })),
  );
  const wires = placementWiresFromSegments(segs, input.layerId);
  return {
    kind: wires.length > 0 ? "done" : "empty",
    segs,
    wires,
    links: wires.length,
    armEdge: wires.length > 0,
  };
}

/** Live D/Q (and friends) for setup/hold edge pedagogy — not a fake Q bit. */
export function seqLabeledWant(lab: string): boolean {
  const u = lab.toUpperCase();
  return u === "D" || u === "Q" || u === "CLK" || /^D\d+$/.test(u) || /^Q\d+$/.test(u);
}

export function sampleSeqLabeledValues(input: {
  probeRows: readonly { name?: string; val?: unknown }[];
  components?: readonly { id: string; typeId: string; label?: string }[];
  pinMap: Record<string, string>;
  drives: Record<string, string | undefined>;
  engineGet?: (node: string) => string | undefined;
}): Record<string, string> {
  const values: Record<string, string> = {};
  try {
    for (const row of input.probeRows) {
      const name = String(row.name ?? "");
      if (!seqLabeledWant(name)) continue;
      values[name.toUpperCase()] = String(row.val ?? "X");
    }
  } catch {
    /* */
  }
  if (!input.components) return values;
  try {
    for (const c of input.components) {
      const lab = String(c.label ?? "").toUpperCase();
      if (!lab || !seqLabeledWant(lab)) continue;
      if (lab in values && values[lab] !== "X" && values[lab] !== "?") continue;
      if (c.typeId === "C-INPUT" || c.typeId === "C-BUTTON") {
        values[lab] = String(input.drives[c.id] ?? "0");
        continue;
      }
      const keys = Object.keys(input.pinMap).filter((k) => k.startsWith(`${c.id}.`));
      const prefer = keys.find((k) => /\.(q|d|y|a|out)$/i.test(k)) ?? keys[0] ?? null;
      if (prefer && input.engineGet) {
        const node = input.pinMap[prefer];
        if (node) values[lab] = String(input.engineGet(node) ?? "X");
      }
    }
  } catch {
    /* */
  }
  return values;
}

export function mergeSeqEdgeValues(
  beforeVals: Record<string, string>,
  afterVals: Record<string, string>,
  afterClk: string,
): Record<string, string> {
  const values: Record<string, string> = {
    ...beforeVals,
    ...afterVals,
    CLK: afterClk,
  };
  // Prefer post-edge Q (capture) and pre-edge D (setup) when both exist.
  if (beforeVals.D != null) values.D = beforeVals.D;
  if (afterVals.Q != null) values.Q = afterVals.Q;
  return values;
}

export function toggleClockPhase(before: string): "0" | "1" {
  return before === "0" ? "1" : "0";
}

export function clockEdgeStatusKey(
  before: string,
  after: string,
): "status.edgeRise" | "status.edgeFall" | "status.edgeHold" {
  if (before === "0" && after === "1") return "status.edgeRise";
  if (before === "1" && after === "0") return "status.edgeFall";
  return "status.edgeHold";
}

export function planClockEdge(input: {
  before: string;
  beforeVals: Record<string, string>;
  afterVals: Record<string, string>;
}): {
  after: string;
  values: Record<string, string>;
  edge: "rise" | "fall" | "tick";
  edgeKey: "status.edgeRise" | "status.edgeFall" | "status.edgeHold";
} {
  const after = toggleClockPhase(input.before);
  const values = mergeSeqEdgeValues(input.beforeVals, input.afterVals, after);
  return {
    after,
    values,
    edge: edgeKind(String(input.before), String(after)),
    edgeKey: clockEdgeStatusKey(input.before, after),
  };
}
