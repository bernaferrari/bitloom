import {
  addWire,
  listComponents,
  listJunctions,
  listWires,
  listLayers,
  setLayers,
  addJunction,
  deleteComponent,
  deleteWire,
  deleteJunction,
  moveJunction,
  placeComponent,
  setComponentFields,
  setWireFields,
  type CircuitBinding,
} from "@signal-foundry/collab";
import type { EditorCommandPorts } from "./commands";
import { planConnectedComponentUpdate } from "./connectedMovement";
import { componentWorldPins, type GeometryCircuitLibrary } from "./componentGeometry";
import { terminalLead } from "../wiring/terminalLead";
import { planJunctionMovement } from "./junctionMovement";
import { closestRoutePoint, routePoints } from "../wiring/routedPath";

/** The sole adapter between typed editor commands and collaborative document mutations. */
export function createCollabCommandPorts(
  binding: CircuitBinding,
  library: GeometryCircuitLibrary = {},
): EditorCommandPorts {
  const updateWire: EditorCommandPorts["updateWire"] = (id, fields, origin) => {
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
  };
  const updateComponent: EditorCommandPorts["updateComponent"] = (id, fields, origin = "local") => {
    const component = listComponents(binding).find((candidate) => candidate.id === id);
    if (!component) return;
    const wires = planConnectedComponentUpdate(
      component,
      fields,
      listWires(binding),
      listJunctions(binding),
      library,
    );
    binding.doc.transact(() => {
      for (const wire of wires) updateWire(wire.id, wire.fields, origin);
      setComponentFields(binding, id, fields, origin);
    }, origin);
  };
  return {
    mergeLayers: (layers, origin = "local") => {
      const current = listLayers(binding);
      const missing = layers.filter(
        (layer) => !current.some((existing) => existing.id === layer.id),
      );
      if (missing.length) setLayers(binding, [...current, ...missing], origin);
    },
    placeComponent: (typeId, position, options) =>
      placeComponent(binding, typeId, position, options),
    moveComponent: (id, position, origin) => updateComponent(id, position, origin),
    deleteComponent: (id, origin) => deleteComponent(binding, id, origin),
    updateComponent,
    addWire: (points, options) => {
      let route = [...points];
      const components = listComponents(binding);
      for (const side of ["start", "end"] as const) {
        const endpoint = options?.[side];
        const component = endpoint && components.find((c) => c.id === endpoint.componentId);
        const pin =
          component && componentWorldPins(component, library).find((p) => p.id === endpoint?.pinId);
        if (pin) route = terminalLead(route, pin.normal, side === "end");
      }
      return addWire(binding, route, options);
    },
    updateWire,
    deleteWire: (id, origin) => deleteWire(binding, id, origin),
    addJunction: (position, wireIds = [], id, origin) => {
      const wire = listWires(binding).find((candidate) => wireIds.includes(candidate.id));
      const projected = wire && closestRoutePoint(routePoints(wire.points), position);
      return addJunction(binding, projected?.point ?? position, wireIds, {
        ...(id === undefined ? {} : { id }),
        ...(origin === undefined ? {} : { origin }),
      });
    },
    moveJunction: (id, position, origin = "local") => {
      const junctions = listJunctions(binding);
      const junction = junctions.find((candidate) => candidate.id === id);
      if (!junction) return;
      const updates = planJunctionMovement(junction, position, listWires(binding), junctions);
      binding.doc.transact(() => {
        for (const wire of updates) updateWire(wire.id, wire.fields, origin);
        moveJunction(binding, id, position, origin);
      }, origin);
    },
    deleteJunction: (id, origin) => deleteJunction(binding, id, origin),
    transact: (origin, run) => binding.doc.transact(run, origin),
  };
}
