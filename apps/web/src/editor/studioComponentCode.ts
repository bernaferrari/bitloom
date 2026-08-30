import type { CircuitBinding, YComponent } from "@signal-foundry/collab";
import { listWires } from "@signal-foundry/collab";
import { getComponentDef, getVariant } from "@signal-foundry/components";
import {
  bindComponentNets,
  componentToCode,
  type ComponentCodeLang,
  type ComponentHdlInput,
} from "@signal-foundry/hdl";
import { netlistFromCircuit } from "@signal-foundry/simulator-js";
import { toLibComp } from "./studioCircuitAdapters";
import type { StudioCircuitLibraryEntry } from "./studioCircuitLibraryActions";

/** Build the selected component's HDL view, enriching it with bound nets when available. */
export function selectedComponentCodeFor(
  component: YComponent | null,
  components: readonly YComponent[],
  binding: CircuitBinding | undefined,
  circuitLibrary: Readonly<Record<string, StudioCircuitLibraryEntry>>,
  codeLang: ComponentCodeLang,
): string {
  if (!component) return "";
  const def = getComponentDef(component.typeId);
  const variant = getVariant(component.typeId, component.variant);
  const pins = (variant?.pins ?? def?.pins ?? []).map((pin) => ({
    id: pin.id,
    name: pin.name,
    direction: pin.direction === "out" ? "out" : pin.direction === "inout" ? "inout" : "in",
  }));
  const baseView: ComponentHdlInput = {
    typeId: component.typeId,
    name: def?.name ?? component.typeId.replace(/^C-/, ""),
    instanceId: component.id,
    ...(component.label ? { label: component.label } : {}),
    pins,
  };
  let view: ComponentHdlInput = baseView;
  try {
    if (binding) {
      const parts = components.map((candidate) => toLibComp(candidate));
      const wires = listWires(binding).map((wire) => ({
        id: String(wire.id),
        points: wire.points as number[],
      }));
      const netlist = netlistFromCircuit(parts, wires, circuitLibrary);
      const netParts = parts.map((part) => ({
        id: part.id,
        typeId: part.typeId,
        x: part.x,
        y: part.y,
        ...(part.label ? { label: part.label } : {}),
      }));
      const nets = bindComponentNets(netParts, netlist);
      const bound = nets.filter((net) => net.compId === String(component.id));
      if (bound.length) view = { ...baseView, nets: bound };
    }
  } catch {
    // Catalog-only output remains useful when a partially edited circuit cannot bind.
  }
  return componentToCode(view, codeLang);
}
