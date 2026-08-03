import type { YComponent, YWire } from "@signal-foundry/collab";

export const CONTRACT_TYPE = "C-CONTRACT";

export type FrameRect = { x: number; y: number; w: number; h: number };

/** Default Foundry contract frame size (world units). */
export const DEFAULT_FRAME_SIZE = { w: 640, h: 400 };

/**
 * Mission id stored on a contract frame.
 * Prefer `code` (repurposed as mission ref), then label patterns `contract:<id>` / raw id.
 */
export function frameMissionId(c: Pick<YComponent, "typeId" | "label" | "code">): string | null {
  if (c.typeId !== CONTRACT_TYPE) return null;
  const code = (c.code ?? "").trim();
  if (code) return code;
  const label = (c.label ?? "").trim();
  if (!label) return null;
  const m = label.match(/^contract:\s*(.+)$/i);
  if (m?.[1]) return m[1].trim();
  if (/^sf\./.test(label) || label.startsWith("mission:")) {
    return label.replace(/^mission:\s*/i, "");
  }
  return label;
}

export function frameRect(
  c: Pick<YComponent, "x" | "y">,
  size: { w: number; h: number } = DEFAULT_FRAME_SIZE,
): FrameRect {
  return { x: c.x, y: c.y, w: size.w, h: size.h };
}

export function pointInFrame(px: number, py: number, r: FrameRect, pad = 4): boolean {
  return px >= r.x - pad && py >= r.y - pad && px <= r.x + r.w + pad && py <= r.y + r.h + pad;
}

export function componentInFrame(
  c: Pick<YComponent, "id" | "typeId" | "x" | "y">,
  r: FrameRect,
  sizeOf?: (c: Pick<YComponent, "typeId">) => { w: number; h: number },
): boolean {
  if (c.typeId === CONTRACT_TYPE) return false;
  const s = sizeOf?.(c) ?? { w: 40, h: 40 };
  const cx = c.x + s.w / 2;
  const cy = c.y + s.h / 2;
  return pointInFrame(cx, cy, r);
}

export function findContractFrame(
  components: readonly YComponent[],
  missionId: string,
): YComponent | null {
  return (
    components.find((c) => c.typeId === CONTRACT_TYPE && frameMissionId(c) === missionId) ?? null
  );
}

/**
 * Scope a mission check to parts inside the matching contract frame.
 * If no frame exists for the mission, return the full world (Free Foundry).
 */
export function scopeToContractFrame(
  missionId: string,
  components: YComponent[],
  wires: YWire[],
  sizeOf?: (c: Pick<YComponent, "typeId">) => { w: number; h: number },
): { components: YComponent[]; wires: YWire[]; framed: boolean; frame: YComponent | null } {
  const frame = findContractFrame(components, missionId);
  if (!frame) {
    return { components, wires, framed: false, frame: null };
  }
  const r = frameRect(frame);
  const comps = components.filter(
    (c) => c.id === frame.id || componentInFrame(c, r, sizeOf),
  );
  // Drop the frame itself from sim/check parts
  const parts = comps.filter((c) => c.typeId !== CONTRACT_TYPE);
  const idSet = new Set(parts.map((c) => c.id as string));
  const scopedWires = wires.filter((w) => {
    const pts = w.points;
    if (pts.length < 4) return false;
    const mids = [
      { x: pts[0]!, y: pts[1]! },
      { x: pts[pts.length - 2]!, y: pts[pts.length - 1]! },
    ];
    // keep wire if both ends land near any in-frame part box
    return mids.every((p) =>
      parts.some((c) => {
        const s = sizeOf?.(c) ?? { w: 48, h: 40 };
        return p.x >= c.x - 10 && p.x <= c.x + s.w + 10 && p.y >= c.y - 10 && p.y <= c.y + s.h + 10;
      }),
    );
  });
  void idSet;
  return { components: parts, wires: scopedWires, framed: true, frame };
}

export function makeContractFramePlaceOpts(missionId: string, title?: string) {
  return {
    label: title?.trim() || missionId,
    code: missionId,
  };
}

/** Place frame so existing parts sit inside with padding. */
export function placeFrameOrigin(
  components: readonly { typeId: string; x: number; y: number }[],
  size: { w: number; h: number } = DEFAULT_FRAME_SIZE,
  pad = 48,
): { x: number; y: number } {
  const parts = components.filter((c) => c.typeId !== CONTRACT_TYPE);
  if (!parts.length) return { x: 40, y: 40 };
  const minX = Math.min(...parts.map((c) => c.x)) - pad;
  const minY = Math.min(...parts.map((c) => c.y)) - pad;
  return { x: Math.min(minX, 40), y: Math.min(minY, 40) };
}
