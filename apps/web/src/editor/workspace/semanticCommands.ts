import type { EditorPoint } from "../selection/geometry";

export const PLACE_COMPONENT_EVENT = "circuit-studio:place-component";
export const CONNECT_PINS_EVENT = "circuit-studio:connect-pins";
export const INSERT_COMPONENT_EVENT = "circuit-studio:insert-component";
export const EDIT_PROPERTIES_EVENT = "circuit-studio:edit-properties";
export const MAKE_CHIP_EVENT = "circuit-studio:make-chip";
export const ENTER_MODULE_EVENT = "circuit-studio:enter-module";
export const EXIT_MODULE_EVENT = "circuit-studio:exit-module";
export const OPEN_LAYERS_EVENT = "circuit-studio:open-layers";
export const TOGGLE_SELECTED_INPUT_EVENT = "circuit-studio:toggle-selected-input";
export const STEP_CLOCK_EVENT = "circuit-studio:step-clock";

export type SemanticPlaceRequest = Readonly<{ typeId: string; position: EditorPoint }>;
export type SemanticPinRef = Readonly<{ componentIndex: number; pinId: string }>;
export type SemanticConnectRequest = Readonly<{ from: SemanticPinRef; to: SemanticPinRef }>;

export type PlacementSize = Readonly<{ width: number; height: number }>;
export type PlacementRect = EditorPoint & PlacementSize;

export function viewportPlacementPoint(
  center: EditorPoint,
  size: PlacementSize,
  occupied: readonly PlacementRect[],
  grid = 20,
): EditorPoint {
  const snap = (value: number) => Math.round(value / grid) * grid;
  const origin = { x: snap(center.x - size.width / 2), y: snap(center.y - size.height / 2) };
  const clear = (point: EditorPoint) =>
    occupied.every(
      (other) =>
        point.x + size.width + grid <= other.x ||
        point.x >= other.x + other.width + grid ||
        point.y + size.height + grid <= other.y ||
        point.y >= other.y + other.height + grid,
    );
  if (clear(origin)) return origin;
  for (let ring = 1; ring <= 16; ring += 1) {
    const radiusX = ring * (Math.max(size.width, ...occupied.map(({ width }) => width)) + grid);
    const radiusY = ring * (Math.max(size.height, ...occupied.map(({ height }) => height)) + grid);
    const candidates = [
      { x: snap(origin.x - radiusX), y: origin.y },
      { x: snap(origin.x + radiusX), y: origin.y },
      { x: origin.x, y: snap(origin.y - radiusY) },
      { x: origin.x, y: snap(origin.y + radiusY) },
      { x: snap(origin.x - radiusX), y: snap(origin.y - radiusY) },
      { x: snap(origin.x + radiusX), y: snap(origin.y - radiusY) },
      { x: snap(origin.x - radiusX), y: snap(origin.y + radiusY) },
      { x: snap(origin.x + radiusX), y: snap(origin.y + radiusY) },
    ];
    const candidate = candidates.find(clear);
    if (candidate) return candidate;
  }
  return origin;
}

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
