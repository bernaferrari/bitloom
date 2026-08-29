import {
  addWire,
  addJunction,
  deleteComponent,
  deleteWire,
  deleteJunction,
  moveJunction,
  moveComponent,
  placeComponent,
  setComponentFields,
  setWireFields,
  type CircuitBinding,
} from "@signal-foundry/collab";
import type { EditorCommandPorts } from "./commands";

/** The sole adapter between typed editor commands and collaborative document mutations. */
export function createCollabCommandPorts(binding: CircuitBinding): EditorCommandPorts {
  return {
    placeComponent: (typeId, position, options) =>
      placeComponent(binding, typeId, position, options),
    moveComponent: (id, position, origin) => moveComponent(binding, id, position, origin),
    deleteComponent: (id, origin) => deleteComponent(binding, id, origin),
    updateComponent: (id, fields, origin) => setComponentFields(binding, id, fields, origin),
    addWire: (points, options) => addWire(binding, points, options),
    updateWire: (id, fields, origin) => {
      const { points, ...rest } = fields;
      setWireFields(
        binding,
        id,
        {
          ...rest,
          ...(points ? { points: points.flatMap((point) => [point.x, point.y]) } : {}),
        },
        origin,
      );
    },
    deleteWire: (id, origin) => deleteWire(binding, id, origin),
    addJunction: (position, wireIds, id, origin) =>
      addJunction(binding, position, wireIds, {
        ...(id === undefined ? {} : { id }),
        ...(origin === undefined ? {} : { origin }),
      }),
    moveJunction: (id, position, origin) => moveJunction(binding, id, position, origin),
    deleteJunction: (id, origin) => deleteJunction(binding, id, origin),
    transact: (origin, run) => binding.doc.transact(run, origin),
  };
}
