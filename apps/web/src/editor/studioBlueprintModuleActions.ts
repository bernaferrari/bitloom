import { uiText as t, type LocaleId } from "../lib/i18n";
import type { GeometryCircuitLibrary } from "./document/componentGeometry";
import type { BatchEditorCommand } from "./document/commands";
import {
  buildBlueprintPlacement,
  createBlueprintFromSelection,
  listBlueprints,
  type Blueprint,
} from "../lib/blueprints";
import { listComponents, listWires, type CircuitBinding } from "@signal-foundry/collab";
import { createComponentId, type ComponentId, type Point } from "@signal-foundry/core";
import { snapToGrid } from "@signal-foundry/renderer";
import { generatedPlacementCommand } from "./workspace/generatedPlacement";

const GRID = 10;

export type StudioBlueprintModulePorts = Readonly<{
  binding: () => CircuitBinding | undefined;
  canMutate: () => boolean;
  selectedIds: () => string[];
  circuitLibrary: () => GeometryCircuitLibrary;
  blueprints: () => Blueprint[];
  setBlueprints: (next: Blueprint[]) => void;
  setSelectedIds: (ids: string[]) => void;
  setBlueprintStamp: (stamp: null) => void;
  setTool: (tool: string) => void;
  setStatus: (status: string) => void;
  locale: () => LocaleId;
  track: (event: { type: "blueprint_save"; count: number }) => void;
  dispatchDocumentCommand: (command: BatchEditorCommand) => unknown;
  refresh: () => void;
  runSim: () => void;
}>;

export interface StudioBlueprintModuleActions {
  saveBlueprint(): void;
  placeBlueprint(bp: Blueprint, at: { x: number; y: number }): void;
}

/** Blueprint save/place actions for the studio palette (verbatim move). */
export function createStudioBlueprintModuleActions(
  p: StudioBlueprintModulePorts,
): StudioBlueprintModuleActions {
  function saveBlueprint() {
    if (!p.binding()) return;
    const ids = p.selectedIds();
    if (ids.length === 0) {
      p.setStatus(t("status.selectStamp", p.locale()));
      return;
    }
    const bp = createBlueprintFromSelection(
      t("status.stampName", p.locale()).replace("{n}", String(p.blueprints().length + 1)),
      listComponents(p.binding()!),
      listWires(p.binding()!),
      ids,
      p.circuitLibrary(),
    );
    if (!bp) return;
    p.setBlueprints(listBlueprints());
    p.setStatus(t("status.blueprintSaved", p.locale()).replace("{name}", bp.name));
    p.track({ type: "blueprint_save", count: bp.components.length });
  }

  function placeBlueprint(bp: Blueprint, at: { x: number; y: number }) {
    if (!p.binding() || !p.canMutate()) return;
    const origin = snapToGrid(at, GRID);
    const placement = buildBlueprintPlacement(bp, origin);
    const created = placement.components.map(() => String(createComponentId()));
    p.dispatchDocumentCommand(
      generatedPlacementCommand({
        components: placement.components.map((component, index) => ({
          ...component,
          id: created[index] as ComponentId,
        })),
        wires: placement.wires.flatMap((wire) => {
          const points: Point[] = [];
          for (let i = 0; i + 1 < wire.points.length; i += 2)
            points.push({ x: wire.points[i]!, y: wire.points[i + 1]! });
          return points.length >= 2 ? [{ ...wire, points }] : [];
        }),
      }),
    );
    p.setSelectedIds(created);
    p.setBlueprintStamp(null);
    p.setTool("select");
    p.setStatus(t("status.placeArmed", p.locale()).replace("{name}", bp.name));
    p.refresh();
    queueMicrotask(() => p.runSim());
  }

  return { saveBlueprint, placeBlueprint };
}
