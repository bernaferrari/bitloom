export function findExistingContract<T extends { typeId: string; code?: string; label?: string }>(
  comps: readonly T[],
  contractType: string,
  mission: { id: string; title: string },
): T | undefined {
  return comps.find(
    (c) =>
      c.typeId === contractType &&
      (c.code === mission.id ||
        c.label === mission.id ||
        c.label === mission.title ||
        c.label === `contract:${mission.id}`),
  );
}

export function contractCoverBounds(
  parts: readonly { x: number; y: number }[],
  pad: number,
  defaultSize: { w: number; h: number },
): { minX: number; minY: number; needW: number; needH: number } {
  const minX = Math.min(...parts.map((c) => c.x)) - pad;
  const minY = Math.min(...parts.map((c) => c.y)) - pad;
  const maxX = Math.max(...parts.map((c) => c.x + 48)) + pad;
  const maxY = Math.max(...parts.map((c) => c.y + 40)) + pad;
  return {
    minX,
    minY,
    needW: Math.max(defaultSize.w, maxX - minX),
    needH: Math.max(defaultSize.h, maxY - minY),
  };
}

export function shouldMoveContractFrame(
  existing: { x: number; y: number },
  minX: number,
  minY: number,
): boolean {
  return existing.x > minX + 8 || existing.y > minY + 8;
}

export function planContractFrame(input: {
  existing: { id: string; x: number; y: number } | undefined;
  parts: readonly { x: number; y: number }[];
  pad: number;
  defaultSize: { w: number; h: number };
  origin: { x: number; y: number };
}): { kind: "noop" | "move" | "place-cover" | "place-origin"; x: number; y: number } {
  if (!input.parts.length && input.existing) return { kind: "noop", x: 0, y: 0 };
  if (input.parts.length) {
    const cover = contractCoverBounds(input.parts, input.pad, input.defaultSize);
    if (input.existing) {
      // Reposition frame to cover build; geometry is fixed catalog size — move origin only.
      if (shouldMoveContractFrame(input.existing, cover.minX, cover.minY)) {
        return { kind: "move", x: cover.minX, y: cover.minY };
      }
      return { kind: "noop", x: 0, y: 0 };
    }
    return { kind: "place-cover", x: cover.minX, y: cover.minY };
  }
  if (input.existing) return { kind: "noop", x: 0, y: 0 };
  return { kind: "place-origin", x: input.origin.x, y: input.origin.y };
}

export function scopedFramedMessage(input: {
  framed: boolean;
  ok: boolean;
  base: string;
  scopedFail: string;
  clearSuffix: string;
  framedClear: string;
}): string | undefined {
  if (!input.framed) return input.base || undefined;
  if (!input.ok && input.base) return `${input.base} · ${input.scopedFail}`;
  if (input.ok) {
    return input.base ? `${input.base} · ${input.clearSuffix}` : input.framedClear;
  }
  return input.base || undefined;
}

export function layerIdForComponent(
  typeId: string | undefined,
  layerId: string | undefined,
  activeLayerId: string,
): string {
  // Vias span all floors
  if (typeId === "C-VIA") return activeLayerId;
  return layerId ?? "L0";
}

export function applyEnsureContractFrame<
  T extends { id: unknown; typeId: string; x: number; y: number },
>(p: {
  ready: boolean;
  components: readonly T[];
  contractType: string;
  mission: { id: string; title: string };
  pad: number;
  defaultSize: { w: number; h: number };
  origin: { x: number; y: number };
  findExisting: typeof findExistingContract;
  plan: typeof planContractFrame;
  move: (id: unknown, x: number, y: number) => void;
  place: (x: number, y: number) => void;
  announce: () => void;
}): void {
  if (!p.ready) return;
  const existing = p.findExisting(p.components, p.contractType, p.mission);
  const plan = p.plan({
    existing: existing ? { id: String(existing.id), x: existing.x, y: existing.y } : undefined,
    parts: p.components.filter((c) => c.typeId !== p.contractType),
    pad: p.pad,
    defaultSize: p.defaultSize,
    origin: p.origin,
  });
  if (plan.kind === "noop") return;
  if (plan.kind === "move" && existing) {
    p.move(existing.id, plan.x, plan.y);
    return;
  }
  p.place(plan.x, plan.y);
  p.announce();
}

export function applyScopedMissionCheck<
  M extends { id: string; scaffold?: string },
  R extends { ok: boolean; message?: string },
>(p: {
  bindingReady: boolean;
  mission: M;
  wantsFrame: boolean;
  ensureFrame: (mission: M) => void;
  scope: (missionId: string) => { components: unknown[]; wires: unknown[]; framed: boolean };
  check: (mission: M, components: unknown[], wires: unknown[]) => R;
  framedMessage: (input: {
    framed: boolean;
    ok: boolean;
    base: string;
    scopedFail: string;
    clearSuffix: string;
    framedClear: string;
  }) => string | undefined;
  baseMessage: (result: R) => string;
  scopedFail: string;
  clearSuffix: string;
  framedClear: string;
}): R {
  if (!p.bindingReady) return p.check(p.mission, [], []);
  if (p.wantsFrame) {
    try {
      p.ensureFrame(p.mission);
    } catch {
      /* */
    }
  }
  const scoped = p.scope(p.mission.id);
  const result = p.check(p.mission, scoped.components, scoped.wires);
  const base = p.baseMessage(result);
  const message = p.framedMessage({
    framed: scoped.framed,
    ok: result.ok,
    base,
    scopedFail: p.scopedFail,
    clearSuffix: p.clearSuffix,
    framedClear: p.framedClear,
  });
  return message && message !== base ? { ...result, message } : result;
}
