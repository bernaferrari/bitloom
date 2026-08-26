import { t, type LocaleId } from "../lib/i18n";
import { listComponents, type CircuitBinding, type YComponent } from "@signal-foundry/collab";
import { screenToWorld } from "@signal-foundry/renderer";
import { orthogonalizePoints, type StudioPoint } from "./studioOrthogonalize";
import { pushModuleParent } from "../lib/modulePath";
import { resolveCanvasDblClick } from "./studioWindowKeys";
import type { CanvasRenderer } from "@signal-foundry/renderer";

const GRID = 10;

export type StudioCanvasNavPorts = Readonly<{
  renderer: () => CanvasRenderer | undefined;
  binding: () => CircuitBinding | undefined;
  components: () => readonly YComponent[];
  componentDefSize: (typeId: string) => { width: number; height: number };
  tool: () => string;
  hitTest: (world: StudioPoint) => string | null;
  fitCircuitToView: (pad?: number) => void;
  setSelectedIds: (ids: string[]) => void;
  setSelectedWireIds: (ids: string[]) => void;
  setInspectorTab: (tab: "props") => void;
  setRightPanelOpen: (open: boolean) => void;
  projectId: () => string;

  circuitId: () => string;
  setModuleStack: (stack: string[]) => void;
  onSelectCircuit: (id: string) => void;

  setImplLevel: (level: "cmos") => void;
  markCmosForgeOpened: () => void;
  grantAchievement: (id: "cmos_opened") => void;
  setStatus: (status: string) => void;
  locale: () => LocaleId;
  refresh: () => void;
}>;

export interface StudioCanvasNavActions {
  orthogonalize(a: StudioPoint, b: StudioPoint): StudioPoint[];
  enterModule(component: YComponent): void;
  onCanvasDblClick(e: MouseEvent): void;
}

/** Canvas double-click navigation + obstacle-aware wire routing (verbatim move). */
export function createStudioCanvasNavActions(
  p: StudioCanvasNavPorts,
): StudioCanvasNavActions {
  function orthogonalize(a: StudioPoint, b: StudioPoint): StudioPoint[] {
    return orthogonalizePoints(
      a,
      b,
      p.components(),
      p.componentDefSize,
      GRID,
    );
  }

  function enterModule(component: YComponent) {
    if (component.typeId !== "C-SUBCIRCUIT" || !component.refCircuitId) return;
    const stack = pushModuleParent(p.projectId(), p.circuitId());
    p.setModuleStack(stack);
    p.onSelectCircuit(component.refCircuitId);
    p.setStatus(t("status.openModule", p.locale()).replace("{name}", component.label || "child"));
  }

  function onCanvasDblClick(e: MouseEvent) {
    const renderer = p.renderer();
    const binding = p.binding();
    if (!renderer || !binding) return;
    const screen = renderer.clientToScreen(e.clientX, e.clientY);
    const world = screenToWorld(renderer.getCamera(), screen);
    const hit = p.hitTest(world);
    const comp = hit ? listComponents(binding).find((c) => c.id === hit) : undefined;
    const action = resolveCanvasDblClick({
      tool: p.tool(),
      hitId: hit,
      ...(comp?.typeId ? { typeId: comp.typeId } : {}),
      ...(comp?.refCircuitId ? { refCircuitId: String(comp.refCircuitId) } : {}),
    });
    if (action === "ignore") return;
    if (action === "fit") {
      // Empty double-click → fit board (Figma: zoom to fit)
      p.fitCircuitToView();
      p.setStatus(t("status.fitToView", p.locale()));
      return;
    }
    // Focus selection + open props; gates open at CMOS depth
    p.setSelectedIds([hit!]);
    p.setSelectedWireIds([]);
    p.setInspectorTab("props");
    p.setRightPanelOpen(true);
    if (action === "enter-module" && comp) {
      enterModule(comp);
      return;
    }
    if (action === "open-cmos") {
      p.setImplLevel("cmos");
      p.markCmosForgeOpened();
      p.grantAchievement("cmos_opened");
      p.setStatus(t("status.openedCmos", p.locale()));
    } else {
      p.setStatus(t("status.editProperties", p.locale()));
    }
    p.refresh();
  }

  return { orthogonalize, enterModule, onCanvasDblClick };
}
