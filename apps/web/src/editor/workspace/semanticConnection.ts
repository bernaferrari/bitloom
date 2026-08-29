import type { EditorPoint } from "../selection/geometry";
import { validateConnection, type ConnectionVerdict } from "../wiring/connection";
import type { SemanticConnectRequest } from "./semanticCommands";

export type SemanticConnectionPin = Readonly<{
  id: string;
  x: number;
  y: number;
  dir: "in" | "out" | "inout";
  width: number;
}>;

export type SemanticConnectionPlan = Readonly<{
  verdict: ConnectionVerdict;
  points: readonly [EditorPoint, EditorPoint];
  routed?: readonly EditorPoint[];
  endpointOptions?: Readonly<{
    start: Readonly<{ componentId: string; pinId: string; role: "source" | "target" | "inout" }>;
    end: Readonly<{ componentId: string; pinId: string; role: "source" | "target" | "inout" }>;
  }>;
}>;

/**
 * Resolve an index-based semantic connection against one normalized component
 * snapshot. It keeps pin lookup, direction validation, and endpoint role
 * normalization out of the DOM event lifecycle while leaving command dispatch
 * and user-facing status in the studio owner.
 */
export function planSemanticConnection<T extends { id: string }>(
  components: readonly T[],
  request: SemanticConnectRequest,
  pinsFor: (component: T) => readonly SemanticConnectionPin[],
  route: (from: EditorPoint, to: EditorPoint) => readonly EditorPoint[],
): SemanticConnectionPlan | null {
  const fromComponent = components[request.from.componentIndex];
  const toComponent = components[request.to.componentIndex];
  if (!fromComponent || !toComponent) return null;
  const from = pinsFor(fromComponent).find((pin) => pin.id === request.from.pinId);
  const to = pinsFor(toComponent).find((pin) => pin.id === request.to.pinId);
  if (!from || !to) return null;

  const points: readonly [EditorPoint, EditorPoint] = [
    { x: from.x, y: from.y },
    { x: to.x, y: to.y },
  ];
  const verdict = validateConnection(
    {
      componentId: String(fromComponent.id),
      pinId: from.id,
      direction: from.dir,
      width: from.width,
    },
    { componentId: String(toComponent.id), pinId: to.id, direction: to.dir, width: to.width },
  );
  if (!verdict.valid) return { verdict, points };

  const role = (direction: "in" | "out" | "inout", source: boolean) =>
    direction === "inout" ? ("inout" as const) : source ? ("source" as const) : ("target" as const);
  const driverPoint =
    verdict.driver.componentId === String(fromComponent.id) && verdict.driver.pinId === from.id
      ? points[0]
      : points[1];
  const receiverPoint =
    verdict.receiver.componentId === String(fromComponent.id) && verdict.receiver.pinId === from.id
      ? points[0]
      : points[1];
  return {
    verdict,
    points,
    routed: route(driverPoint, receiverPoint),
    endpointOptions: {
      start: {
        componentId: verdict.driver.componentId,
        pinId: verdict.driver.pinId,
        role: role(verdict.driver.direction, true),
      },
      end: {
        componentId: verdict.receiver.componentId,
        pinId: verdict.receiver.pinId,
        role: role(verdict.receiver.direction, false),
      },
    },
  };
}
