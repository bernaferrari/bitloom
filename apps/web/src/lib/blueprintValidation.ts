import type { Blueprint } from "./blueprints";

type StoredBlueprint = Omit<Blueprint, "components"> & {
  components: (Omit<Blueprint["components"][number], "rotation"> & { rotation?: number })[];
};

const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown): value is string => typeof value === "string";
const identity = (value: unknown): value is string => text(value) && !!value;
const finite = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);
const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every(text);
const optional = (value: unknown, check: (value: unknown) => boolean) =>
  value === undefined || check(value);
const positiveInteger = (value: unknown) => finite(value) && Number.isInteger(value) && value > 0;
const endpoint = (value: unknown) =>
  record(value) &&
  identity(value.componentId) &&
  identity(value.pinId) &&
  ["source", "target", "inout"].includes(String(value.role));

/** Validate each record independently: a damaged pattern must not hide its neighbors. */
export function isStoredBlueprint(value: unknown): value is StoredBlueprint {
  if (
    !record(value) ||
    !text(value.id) ||
    !value.id ||
    !text(value.name) ||
    !text(value.createdAt) ||
    !Array.isArray(value.components) ||
    !Array.isArray(value.wires)
  )
    return false;
  if (
    !value.components.every(
      (part) =>
        record(part) &&
        text(part.typeId) &&
        finite(part.x) &&
        finite(part.y) &&
        optional(part.id, identity) &&
        optional(part.rotation, finite) &&
        [
          "id",
          "label",
          "variant",
          "groupId",
          "refCircuitId",
          "code",
          "inputValue",
          "layerId",
        ].every((key) => optional(part[key], text)) &&
        optional(part.locked, (locked) => typeof locked === "boolean") &&
        optional(part.zIndex, finite),
    )
  )
    return false;
  if (
    !value.wires.every(
      (wire) =>
        record(wire) &&
        Array.isArray(wire.points) &&
        wire.points.length >= 4 &&
        wire.points.length % 2 === 0 &&
        wire.points.every(finite) &&
        optional(wire.id, identity) &&
        ["id", "label", "layerId"].every((key) => optional(wire[key], text)) &&
        optional(wire.start, endpoint) &&
        optional(wire.end, endpoint) &&
        optional(wire.junctionIds, strings) &&
        optional(wire.bitWidth, positiveInteger) &&
        optional(
          wire.busTap,
          (tap) =>
            record(tap) &&
            positiveInteger(tap.sourceWidth) &&
            positiveInteger(tap.width) &&
            finite(tap.offset) &&
            Number.isInteger(tap.offset) &&
            tap.offset >= 0 &&
            tap.offset + Number(tap.width) <= Number(tap.sourceWidth),
        ),
    )
  )
    return false;
  if (
    !optional(
      value.junctions,
      (junctions) =>
        Array.isArray(junctions) &&
        junctions.every(
          (junction) =>
            record(junction) &&
            identity(junction.id) &&
            finite(junction.x) &&
            finite(junction.y) &&
            strings(junction.wireIds),
        ),
    )
  )
    return false;
  if (
    !optional(
      value.layers,
      (layers) =>
        Array.isArray(layers) &&
        layers.every(
          (layer) =>
            record(layer) &&
            identity(layer.id) &&
            text(layer.name) &&
            typeof layer.visible === "boolean" &&
            optional(layer.locked, (locked) => typeof locked === "boolean") &&
            optional(layer.color, text) &&
            optional(layer.z, finite),
        ),
    )
  )
    return false;
  if (!optional(value.activeLayerId, text)) return false;
  const pattern = value as StoredBlueprint;
  const componentIds = new Set(pattern.components.flatMap((part) => (part.id ? [part.id] : [])));
  const wireIds = new Set(pattern.wires.flatMap((wire) => (wire.id ? [wire.id] : [])));
  const junctionIds = new Set((pattern.junctions ?? []).map((junction) => junction.id));
  if (
    componentIds.size !== pattern.components.filter((part) => part.id).length ||
    wireIds.size !== pattern.wires.filter((wire) => wire.id).length ||
    junctionIds.size !== (pattern.junctions?.length ?? 0)
  )
    return false;
  return (
    pattern.wires.every(
      (wire) =>
        [wire.start, wire.end].every((ref) => !ref || componentIds.has(ref.componentId)) &&
        (wire.junctionIds ?? []).every((id) => junctionIds.has(id)),
    ) &&
    (pattern.junctions ?? []).every((junction) => junction.wireIds.every((id) => wireIds.has(id)))
  );
}
