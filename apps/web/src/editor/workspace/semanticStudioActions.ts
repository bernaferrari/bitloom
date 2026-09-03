import type { ComponentDef } from "@signal-foundry/components";
import type { Point } from "@signal-foundry/core";
import type { YComponent } from "@signal-foundry/collab";
import { uiText as t, type LocaleId } from "../../lib/i18n";
import type { SemanticEventActions } from "./semanticEvents";
import type { SemanticConnectRequest, SemanticPlaceRequest } from "./semanticCommands";
import { planSemanticConnection, type SemanticConnectionPin } from "./semanticConnection";
import { viewportPlacementPoint } from "./semanticCommands";
import type { ConnectionVerdict } from "../wiring/connection";

type PlacementRect = Readonly<{ x: number; y: number; width: number; height: number }>;
type EndpointOptions = Readonly<{
  start: Readonly<{ componentId: string; pinId: string; role: "source" | "target" | "inout" }>;
  end: Readonly<{ componentId: string; pinId: string; role: "source" | "target" | "inout" }>;
  bitWidth?: number;
}>;

export type SemanticStudioActionPorts = Readonly<{
  canInsert: () => boolean;
  insertionCenter: () => Point | null;
  palette: () => readonly ComponentDef[];
  components: () => readonly YComponent[];
  componentSize: (component: YComponent) => Readonly<{ w: number; h: number }>;
  activeLayerId: () => string | undefined;
  placeComponent: (
    typeId: string,
    position: Point,
    layerId: string | undefined,
  ) => string | undefined;
  addWire: (points: readonly Point[], options: EndpointOptions) => void;
  pinWorld: (component: YComponent) => readonly SemanticConnectionPin[];
  route: (from: Point, to: Point) => readonly Point[];
  onPlaced: (request: SemanticPlaceRequest) => void;
  onInsertDenied: (reason: "read-only" | "unavailable") => void;
  onInserted: (input: Readonly<{ typeId: string; id: string; definition: ComponentDef }>) => void;
  onConnectionRejected: (verdict: ConnectionVerdict) => void;
  onConnected: () => void;
}>;

/**
 * Adapt semantic browser events to typed editor operations. The adapter owns
 * geometry and endpoint normalization; the editor injects all stateful ports.
 */
export function rememberRecentPart(previous: readonly string[], typeId: string): string[] {
  return [typeId, ...previous.filter((candidate) => candidate !== typeId)].slice(0, 12);
}

export function persistRecentParts(typeIds: readonly string[]): void {
  try {
    localStorage.setItem("cs.recentParts", JSON.stringify(typeIds));
  } catch {
    return;
  }
}

export function placeArmedStatus(locale: LocaleId, typeId: string, name: string): string {
  return t("status.placeArmed", locale).replace("{name}", name || typeId.replace(/^C-/, ""));
}

export function createSemanticStudioActions(
  ports: SemanticStudioActionPorts,
): SemanticEventActions {
  const availableDefinition = (typeId: string) =>
    ports.palette().find((item) => item.typeId === typeId);

  return {
    place: (request) => {
      if (!ports.canInsert()) {
        ports.onInsertDenied("read-only");
        return;
      }
      if (!availableDefinition(request.typeId)) {
        ports.onInsertDenied("unavailable");
        return;
      }
      ports.placeComponent(request.typeId, request.position, ports.activeLayerId());
      ports.onPlaced(request);
    },
    insert: (typeId) => {
      if (!ports.canInsert()) {
        ports.onInsertDenied("read-only");
        return;
      }
      const definition = availableDefinition(typeId);
      const center = ports.insertionCenter();
      if (!definition) {
        ports.onInsertDenied("unavailable");
        return;
      }
      if (!center) return;
      const position = viewportPlacementPoint(
        center,
        { width: definition.width, height: definition.height },
        ports.components().map((component): PlacementRect => {
          const size = ports.componentSize(component);
          return { x: component.x, y: component.y, width: size.w, height: size.h };
        }),
      );
      const id = ports.placeComponent(typeId, position, ports.activeLayerId());
      if (id) ports.onInserted({ typeId, id, definition });
    },
    connect: (request) => {
      const plan = planSemanticConnection(ports.components(), request, ports.pinWorld, ports.route);
      if (!plan) return;
      if (!plan.verdict.valid || !plan.routed || !plan.endpointOptions) {
        ports.onConnectionRejected(plan.verdict);
        return;
      }
      ports.addWire(
        plan.routed,
        plan.verdict.width > 1
          ? { ...plan.endpointOptions, bitWidth: plan.verdict.width }
          : plan.endpointOptions,
      );
      ports.onConnected();
    },
  };
}
