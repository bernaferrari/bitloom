import { uiText as t, type LocaleId } from "../lib/i18n";
import type { GeometryCircuitLibrary } from "./document/componentGeometry";
import type { BatchEditorCommand } from "./document/commands";
import {
  buildBlueprintPlacement,
  createBlueprintFromSelection,
  listBlueprints,
  type Blueprint,
} from "../lib/blueprints";
import {
  getActiveLayerId,
  listComponents,
  listJunctions,
  listLayers,
  listWires,
  type CircuitBinding,
} from "@signal-foundry/collab";
import { type Point } from "@signal-foundry/core";
import { snapToGrid } from "@signal-foundry/renderer";
import { generatedPlacementCommand } from "./workspace/generatedPlacement";

import { FoldTopologyError } from "../lib/foldCircuitTopology";

const GRID = 10;

export type StudioBlueprintModulePorts = Readonly<{
  binding: () => CircuitBinding | undefined;
  canMutate: () => boolean;
  selectedIds: () => string[];
  circuitLibrary: () => GeometryCircuitLibrary;
  blueprints: () => Blueprint[];
  setBlueprints: (next: Blueprint[]) => void;
  setSelectedIds: (ids: string[]) => void;
  setBlueprintStamp: (stamp: Blueprint | null) => void;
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
    const binding = p.binding();
    if (!binding) return;
    const ids = p.selectedIds();
    if (ids.length === 0) {
      p.setStatus(t("status.selectStamp", p.locale()));
      return;
    }
    let bp: Blueprint | null;
    try {
      bp = createBlueprintFromSelection(
        t("status.stampName", p.locale()).replace("{n}", String(p.blueprints().length + 1)),
        listComponents(binding),
        listWires(binding),
        ids,
        p.circuitLibrary(),
        listJunctions(binding),
        { layers: listLayers(binding), activeLayerId: getActiveLayerId(binding) },
      );
    } catch (error) {
      p.setStatus(blueprintTopologyStatus(p.locale(), error));
      return;
    }
    if (!bp) return;
    p.setBlueprints(listBlueprints());
    p.setBlueprintStamp(bp);
    p.setTool("select");
    p.setStatus(t("status.blueprintSaved", p.locale()).replace("{name}", bp.name));
    p.track({ type: "blueprint_save", count: bp.components.length });
  }

  function placeBlueprint(bp: Blueprint, at: { x: number; y: number }) {
    if (!p.binding() || !p.canMutate()) return;
    const origin = snapToGrid(at, GRID);
    let placement: ReturnType<typeof buildBlueprintPlacement>;
    try {
      placement = buildBlueprintPlacement(bp, origin);
    } catch (error) {
      p.setStatus(blueprintTopologyStatus(p.locale(), error));
      return;
    }
    const created = placement.components.map((component) => String(component.id));
    p.dispatchDocumentCommand(
      generatedPlacementCommand({
        components: placement.components,
        junctions: placement.junctions,
        ...(placement.layers ? { layers: placement.layers } : {}),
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

function blueprintTopologyStatus(locale: LocaleId, error: unknown): string {
  if (error instanceof FoldTopologyError && error.reason === "shared-junction")
    return locale === "pt-BR"
      ? "Selecione todos os ramos desta junção ou desconecte o cruzamento antes de salvar um blueprint."
      : "Select every branch of this junction, or disconnect the crossing before saving a blueprint.";
  if (error instanceof FoldTopologyError && error.reason === "ambiguous-terminal")
    return locale === "pt-BR"
      ? "Um terminal sobrepõe mais de um pino. Separe os componentes ou reconecte o fio antes de salvar um blueprint."
      : "An endpoint overlaps more than one pin. Move the parts apart or reconnect the wire before saving a blueprint.";
  return locale === "pt-BR"
    ? "Este blueprint tem conexões incompletas. Salve-o novamente a partir do circuito original."
    : "This blueprint has incomplete connections. Save it again from the original circuit.";
}
