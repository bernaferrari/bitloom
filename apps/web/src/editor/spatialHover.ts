import type { SpatialPick, SpatialScene } from "@signal-foundry/renderer/spatial";
import { componentCopy } from "../lib/componentCopy";
import type { LocaleId } from "../lib/i18n";

export type SpatialHoverActions = Readonly<{
  canMovePart: (id: string) => boolean;
  canConnectPins: boolean;
  canToggleInput: boolean;
}>;

export function sameSpatialPick(a: SpatialPick | null, b: SpatialPick | null): boolean {
  if (a === b) return true;
  if (!a || !b || a.kind !== b.kind) return false;
  if (a.kind === "wire" && b.kind === "wire") return a.wireId === b.wireId;
  if (a.kind === "pin" && b.kind === "pin")
    return a.componentId === b.componentId && a.pinId === b.pinId;
  return a.kind === "component" && b.kind === "component" && a.componentId === b.componentId;
}

function signalDescription(value: string | undefined, locale: LocaleId): string {
  const pt = locale === "pt-BR";
  if (value === "1") return pt ? "Alto (1)" : "High (1)";
  if (value === "0") return pt ? "Baixo (0)" : "Low (0)";
  if (value === "X") return pt ? "Indeterminado (X)" : "Unknown (X)";
  if (value === "Z") return pt ? "Alta impedância (Z)" : "High impedance (Z)";
  return value || (pt ? "Sem valor de sinal" : "No signal value");
}

/** Describe the actual hit and measured signal, without changing selection. */
export function describeSpatialPick(
  scene: Pick<SpatialScene, "components" | "wires">,
  hit: SpatialPick | null,
  locale: LocaleId,
  actions: SpatialHoverActions,
) {
  if (!hit) return null;
  const pt = locale === "pt-BR";
  if (hit.kind === "wire") {
    const wire = scene.wires.find((entry) => entry.id === hit.wireId);
    return wire
      ? {
          title: wire.label || (pt ? "Sinal" : "Signal"),
          detail: `${wire.bitWidth ?? 1}-bit · ${signalDescription(wire.value, locale)}`,
          cursor: "pointer",
        }
      : null;
  }
  const part = scene.components.find((entry) => entry.id === hit.componentId);
  if (!part) return null;
  const name = componentCopy(part.typeId, locale, { name: part.typeId.replace(/^C-/, "") }).name;
  const title = part.label || name;
  if (hit.kind === "pin") {
    const pin = part.pins?.find((entry) => entry.id === hit.pinId);
    if (!pin) return null;
    const direction =
      pin.dir === "out"
        ? pt
          ? "Saída"
          : "Output"
        : pin.dir === "in"
          ? pt
            ? "Entrada"
            : "Input"
          : pt
            ? "Bidirecional"
            : "Bidirectional";
    return {
      title: `${title} · ${pin.name || pin.id}`,
      detail: `${direction} · ${pin.bitWidth ?? 1}-bit · ${signalDescription(pin.value, locale)}`,
      cursor: actions.canConnectPins ? "crosshair" : "pointer",
    };
  }
  const movable = actions.canMovePart(part.id);
  const activation =
    part.typeId === "C-INPUT" && actions.canToggleInput
      ? pt
        ? "duplo clique para alternar"
        : "double-click to toggle"
      : pt
        ? "duplo clique para inspecionar"
        : "double-click to inspect";
  return {
    title,
    detail: part.locked
      ? `${pt ? "Bloqueada" : "Locked"} · ${activation}`
      : movable
        ? `${pt ? "Arraste para mover" : "Drag to move"} · ${activation}`
        : activation,
    cursor: movable ? "grab" : "pointer",
  };
}

/** Simulation values can change in place; geometry or floor changes invalidate a hit. */
export function spatialHoverGeometryKey(
  scene: Pick<SpatialScene, "components" | "wires">,
  hit: SpatialPick | null,
  layers: SpatialScene["layers"],
): string | null {
  if (!hit) return null;
  const item =
    hit.kind === "wire"
      ? scene.wires.find((wire) => wire.id === hit.wireId)
      : scene.components.find((part) => part.id === hit.componentId);
  if (!item || layers.find((layer) => layer.id === (item.layerId ?? "L0"))?.visible === false)
    return null;
  const floors = layers.map((layer) => [layer.id, layer.z, layer.visible]);
  if ("points" in item) return JSON.stringify([floors, item.points, item.layerId]);
  return JSON.stringify([
    floors,
    item.x,
    item.y,
    item.width,
    item.height,
    item.rotation,
    item.layerId,
    item.pins?.map((pin) => [pin.id, pin.x, pin.y, pin.bitWidth, pin.dir]),
  ]);
}

/** Keep hover graphics local to this view, including stale 2D magnet flags. */
export function withSpatialHover(scene: SpatialScene, hit: SpatialPick | null): SpatialScene {
  const components = scene.components.map((part) => {
    const hovered = !!hit && hit.kind !== "wire" && hit.componentId === part.id;
    const pinId = hovered && hit?.kind === "pin" ? hit.pinId : null;
    const pins = part.pins?.map((pin) => {
      const magnet = !!pinId && pin.id === pinId;
      return !!pin.magnet === magnet ? pin : { ...pin, magnet };
    });
    return !!part.hovered === hovered &&
      (!pins || pins.every((pin, index) => pin === part.pins?.[index]))
      ? part
      : { ...part, hovered, ...(pins ? { pins } : {}) };
  });
  return components.every((part, index) => part === scene.components[index])
    ? scene
    : { ...scene, components };
}
