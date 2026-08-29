import { createMemo } from "solid-js";
import {
  listComponents,
  listWires,
  type CircuitBinding,
  type YComponent,
} from "@signal-foundry/collab";
import { humanizeNode } from "./labels";
import { packedInputValueFor } from "./inspectorPropertiesModel";
import { checkMission, type Mission } from "../lib/missions";
import { debugBoardSnapshot } from "./studioDebugBoard";
import { installStudioDebugHooks } from "./studioHostLeftovers";

export type StudioProbeRowsPorts = Readonly<{
  packedSimValues: () => Record<string, { bits: readonly string[] } | undefined>;
  simValues: () => Record<string, string>;
  signalNames: () => Record<string, string>;
}>;

export interface StudioProbeRow {
  node: string;
  name: string;
  val: string;
}

/** Debug-rail probe rows: named, deduped, ranked, capped at 14 (verbatim move). */
export function createStudioProbeRows(p: StudioProbeRowsPorts) {
  return createMemo<StudioProbeRow[]>(() => {
    const packed = p.packedSimValues();
    const values: Record<string, string> = Object.keys(packed).length
      ? Object.fromEntries(
          Object.entries(packed).map(([node, value]) => [node, value!.bits.join("")]),
        )
      : p.simValues();
    const names = p.signalNames();
    const rows = Object.entries(values)
      .map(([node, val]) => ({
        node,
        name: (names[node] ?? humanizeNode(node)).trim(),
        val,
      }))
      .filter((row) => {
        if (!row.name) return false;
        if (/net/i.test(row.name)) return false;
        if (/^n_/i.test(row.name)) return false;
        return true;
      });
    // Collapse duplicate labels (fanout nets share a name)
    const best = new Map<string, StudioProbeRow>();
    const rank = (v: string) => (v === "1" || v === "0" ? 2 : v === "Z" ? 1 : 0);
    for (const row of rows) {
      const prev = best.get(row.name);
      if (!prev || rank(String(row.val)) > rank(String(prev.val))) best.set(row.name, row);
    }
    return [...best.values()].sort((a, b) => a.name.localeCompare(b.name)).slice(0, 14);
  });
}

export type StudioObservedValuesPorts = Readonly<{
  components: () => readonly YComponent[];
  nodeByCompPin: () => Record<string, string>;
  simValues: () => Record<string, string>;
  packedSimValues: () => Record<string, { bits: readonly string[] } | undefined>;
  inputDrives: () => Record<string, string>;
  geometryFor: (component: YComponent) => { pins: readonly { id: string; direction: string }[] };
}>;

export interface StudioObservedValue {
  id: string;
  typeId: string;
  label: string;
  value: string;
}

/** Per-component observed values for the QA dataset (verbatim move). */
export function studioObservedValues(p: StudioObservedValuesPorts): StudioObservedValue[] {
  const nodes = p.nodeByCompPin();
  const values = p.simValues();
  const packedValues = p.packedSimValues();
  return p.components().map((component) => {
    const geometry = p.geometryFor(component);
    const pin =
      geometry.pins.find((candidate) => candidate.direction === "out") ??
      geometry.pins.find((candidate) => candidate.direction === "in");
    const node = pin ? nodes[`${component.id}.${pin.id}`] : undefined;
    const value = /^C-BUS(1|4|8)-INPUT$/.test(component.typeId)
      ? packedInputValueFor(component).bits.join("")
      : component.typeId === "C-INPUT"
        ? (p.inputDrives()[component.id] ?? "0")
        : node && packedValues[node]
          ? packedValues[node]!.bits.join("")
          : node
            ? (values[node] ?? "X")
            : "X";
    return { id: component.id, typeId: component.typeId, label: component.label ?? "", value };
  });
}

export type StudioDebugHooksBag = Readonly<{
  getBinding: () => CircuitBinding | null | undefined;
  circuitLayers: () => readonly unknown[];
  activeLayerId: () => string | null;
  ghostOtherLayers: () => boolean;
  activeMission: () => Mission | null;
  getPredictionLocked: () => boolean;
  getRenderer: () =>
    | {
        getCamera?: () => unknown;
        getScene?: () => { components?: unknown[]; wires?: unknown[] } | null;
      }
    | null
    | undefined;
  tool: () => string;
}>;

/**
 * Window QA hooks (`__csFit` / `__csDebugBoard`) assembled from the session
 * bag (verbatim move of the App wiring block).
 */
export function installStudioDebugHooksFromBag(
  bag: StudioDebugHooksBag,
  fitCircuitToView: (pad?: number) => void,
) {
  installStudioDebugHooks({
    fit: (pad) => fitCircuitToView(pad ?? 72),
    debugBoard: () => {
      const binding = bag.getBinding();
      const renderer = bag.getRenderer();
      return debugBoardSnapshot({
        bindingReady: !!binding,
        components: binding ? listComponents(binding) : [],
        wires: binding ? listWires(binding) : [],
        layers: bag.circuitLayers() as never,
        activeLayerId: bag.activeLayerId() ?? "",
        ghostOtherLayers: bag.ghostOtherLayers(),
        missionId: bag.activeMission()?.id ?? "",
        check: () => {
          const mission = bag.activeMission();
          return mission && binding
            ? checkMission(mission, listComponents(binding), listWires(binding))
            : null;
        },
        camera: renderer?.getCamera?.(),
        tool: bag.tool(),
        hasRenderer: !!renderer,
        sceneComps: (renderer?.getScene?.()?.components ?? []) as never,
        sceneWires: (renderer?.getScene?.()?.wires ?? []) as never,
        predictionLocked: bag.getPredictionLocked(),
      });
    },
  });
}
