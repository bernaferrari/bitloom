import type { EditorPoint } from "../selection/geometry";

export const PLACE_COMPONENT_EVENT = "circuit-studio:place-component";
export const CONNECT_PINS_EVENT = "circuit-studio:connect-pins";

export type SemanticPlaceRequest = Readonly<{ typeId: string; position: EditorPoint }>;
export type SemanticPinRef = Readonly<{ componentIndex: number; pinId: string }>;
export type SemanticConnectRequest = Readonly<{ from: SemanticPinRef; to: SemanticPinRef }>;

export function resolveSemanticConnection<T>(
  components: readonly T[],
  request: SemanticConnectRequest,
  pinsFor: (component: T) => readonly { id: string; x: number; y: number }[],
): readonly [EditorPoint, EditorPoint] | null {
  const fromComponent = components[request.from.componentIndex];
  const toComponent = components[request.to.componentIndex];
  if (!fromComponent || !toComponent) return null;
  const from = pinsFor(fromComponent).find((pin) => pin.id === request.from.pinId);
  const to = pinsFor(toComponent).find((pin) => pin.id === request.to.pinId);
  return from && to
    ? [
        { x: from.x, y: from.y },
        { x: to.x, y: to.y },
      ]
    : null;
}
