import type { StudioEventHandlers } from "./eventBindings";
import {
  CONNECT_PINS_EVENT,
  INSERT_COMPONENT_EVENT,
  PLACE_COMPONENT_EVENT,
  type SemanticConnectRequest,
  type SemanticPlaceRequest,
} from "./semanticCommands";

export type SemanticEventActions = Readonly<{
  place: (request: SemanticPlaceRequest) => void;
  connect: (request: SemanticConnectRequest) => void;
  insert: (typeId: string) => void;
}>;

function isPoint(value: unknown): value is { x: number; y: number } {
  if (!value || typeof value !== "object") return false;
  const point = value as { x?: unknown; y?: unknown };
  return (
    typeof point.x === "number" &&
    Number.isFinite(point.x) &&
    typeof point.y === "number" &&
    Number.isFinite(point.y)
  );
}

function placeRequest(event: Event): SemanticPlaceRequest | null {
  const detail = (event as CustomEvent<Partial<SemanticPlaceRequest>>).detail;
  return detail &&
    typeof detail.typeId === "string" &&
    detail.typeId.length > 0 &&
    isPoint(detail.position)
    ? { typeId: detail.typeId, position: detail.position }
    : null;
}

function connectRequest(event: Event): SemanticConnectRequest | null {
  const detail = (event as CustomEvent<SemanticConnectRequest>).detail;
  if (!detail || !detail.from || !detail.to) return null;
  const validRef = (value: unknown): value is { componentIndex: number; pinId: string } => {
    if (!value || typeof value !== "object") return false;
    const ref = value as { componentIndex?: unknown; pinId?: unknown };
    return (
      Number.isSafeInteger(ref.componentIndex) &&
      (ref.componentIndex as number) >= 0 &&
      typeof ref.pinId === "string" &&
      ref.pinId.length > 0
    );
  };
  return validRef(detail.from) && validRef(detail.to)
    ? {
        from: { componentIndex: detail.from.componentIndex, pinId: detail.from.pinId },
        to: { componentIndex: detail.to.componentIndex, pinId: detail.to.pinId },
      }
    : null;
}

/** Parse semantic browser events once, before they enter the editor command owner. */
export function createSemanticEventHandlers(actions: SemanticEventActions): StudioEventHandlers {
  return {
    [PLACE_COMPONENT_EVENT]: (event) => {
      const request = placeRequest(event);
      if (request) actions.place(request);
    },
    [CONNECT_PINS_EVENT]: (event) => {
      const request = connectRequest(event);
      if (request) actions.connect(request);
    },
    [INSERT_COMPONENT_EVENT]: (event) => {
      const detail = (event as CustomEvent<{ typeId?: unknown }>).detail;
      if (detail && typeof detail.typeId === "string" && detail.typeId.length > 0)
        actions.insert(detail.typeId);
    },
  };
}
