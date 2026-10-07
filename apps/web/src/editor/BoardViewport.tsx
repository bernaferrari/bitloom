import {
  createEffect,
  createMemo,
  createSignal,
  For,
  on,
  onCleanup,
  onMount,
  Show,
  untrack,
} from "solid-js";
import {
  createSpatialCamera,
  createSpatialProjector,
  fitSpatialCameraToBounds,
  panSpatialCamera,
  spatialRayPlanePoint,
  spatialScreenRay,
} from "@signal-foundry/renderer/spatial";
import {
  deriveBoardGeometry,
  type BoardDocument,
  type BoardPadGeometry,
  type BoardPoint,
} from "@signal-foundry/project-model";
import { buildBoardDrawing, deriveBoardDrawingBounds } from "./boardViewportDrawing";
import { BoardPointerGestures, zoomBoardCameraAt } from "./boardViewportInteraction";
import type { SpatialCamera } from "@signal-foundry/renderer/spatial";
import type { StudioViewMode } from "./StudioViewSwitcher";

const UNIT = 20;
export function BoardViewport(props: {
  board: BoardDocument;
  mode: StudioViewMode;
  activeLayerId: string;
  exploded: boolean;
  xray: boolean;
  selectedNet: string;
  preview?: BoardDocument | undefined;
  invalid?: boolean;
  routing: boolean;
  selectedDeviceId?: string;
  movingDevice?: boolean;
  onSelectDevice?: (id: string) => void;
  onDevicePosition?: (point: BoardPoint) => void;
  onPoint: (point: BoardPoint, padId?: string) => void;
  onCursor: (point: BoardPoint) => void;
  onSelectNet: (id: string) => void;
  label: string;
  fitRevision: number;
}) {
  let element!: SVGSVGElement;
  const [viewport, setViewport] = createSignal({ width: 900, height: 650 });
  const [camera, setCamera] = createSignal({
    ...createSpatialCamera(props.mode === "3d" ? "perspective" : "orthographic"),
    ...(props.mode === "2d" ? { yaw: 0, pitch: Math.PI / 2 } : {}),
  });
  const geometry = createMemo(() => deriveBoardGeometry(props.preview ?? props.board));
  const actual = createMemo(() => deriveBoardGeometry(props.board));
  const displayZ = (z: number) =>
    z +
    (props.exploded && props.mode !== "2d"
      ? (Math.min(geometry().thicknessMm, Math.max(0, z)) / geometry().thicknessMm) * 6
      : 0);
  const project = createMemo(() => createSpatialProjector(camera(), viewport()));
  const screen = (point: BoardPoint, z: number) =>
    project()({ x: point.x * UNIT, y: -point.y * UNIT, z: displayZ(z) * UNIT });
  const drawing = createMemo(() =>
    buildBoardDrawing(geometry(), props.preview ?? props.board, screen, {
      mode: props.mode,
      activeLayerId: props.activeLayerId,
      selectedNet: props.selectedNet,
      xray: props.xray || props.exploded,
      invalidPreview: props.invalid ?? false,
    }),
  );
  const cameras = new Map<StudioViewMode, SpatialCamera>();
  let previousMode = props.mode;
  const activeZ = () =>
    geometry().layers.find((layer) => layer.id === props.activeLayerId)?.centerZMm ??
    geometry().thicknessMm;
  const screenPoint = (event: { clientX: number; clientY: number }) => {
    const rect = element.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  const localPoint = (point: { x: number; y: number }) => {
    const hit = spatialRayPlanePoint(
      spatialScreenRay(camera(), viewport(), point),
      displayZ(activeZ()) * UNIT,
    );
    return hit ? { x: hit.x / UNIT, y: -hit.y / UNIT } : null;
  };
  const fit = () => {
    const bounds = deriveBoardDrawingBounds(actual());
    const flat = props.mode === "2d";
    const base = cameras.get(props.mode) ?? {
      ...createSpatialCamera(props.mode === "3d" ? "perspective" : "orthographic"),
      ...(flat ? { yaw: 0, pitch: Math.PI / 2 } : {}),
      zoom: 1,
    };
    setCamera(
      fitSpatialCameraToBounds(
        {
          min: {
            x: bounds.min.x * UNIT,
            y: -bounds.max.y * UNIT,
            z: displayZ(bounds.min.z) * UNIT,
          },
          max: {
            x: bounds.max.x * UNIT,
            y: -bounds.min.y * UNIT,
            z: displayZ(bounds.max.z) * UNIT,
          },
        },
        viewport(),
        base,
        64,
      ),
    );
  };
  createEffect(
    on(
      () => [props.fitRevision, props.mode, props.exploded, viewport()],
      () => {
        if (!element) return;
        untrack(() => {
          cameras.set(previousMode, camera());
          const changingMode = previousMode !== props.mode;
          previousMode = props.mode;
          if (changingMode && cameras.has(props.mode)) setCamera(cameras.get(props.mode)!);
          else fit();
        });
      },
    ),
  );
  onMount(() => {
    const resize = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0 && entry.contentRect.height > 0)
        setViewport({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    resize.observe(element);
    fit();
    onCleanup(() => resize.disconnect());
  });
  const gestures = new BoardPointerGestures();
  let deviceDrag:
    | {
        pointerId: number;
        start: { x: number; y: number };
        grab: BoardPoint;
        origin: BoardPoint;
      }
    | undefined;
  const [coarsePointer, setCoarsePointer] = createSignal(false);
  const padTargetsExposed = () =>
    props.mode === "2d" || props.routing || props.xray || props.exploded;
  const padTargetRadius = () => (coarsePointer() ? 22 : props.routing ? 18 : 13);
  const padTargetPoint = (pad: BoardPadGeometry) => {
    const layerId = pad.copperLayerIds.includes(props.activeLayerId)
      ? props.activeLayerId
      : camera().pitch < 0
        ? pad.copperLayerIds.at(-1)
        : pad.copperLayerIds[0];
    const z = geometry().layers.find((layer) => layer.id === layerId)?.centerZMm ?? activeZ();
    return screen(pad.positionMm, z);
  };
  const nearestPad = (point: { x: number; y: number }) => {
    if (!padTargetsExposed()) return;
    let nearest: BoardPadGeometry | undefined;
    const radiusSquared = padTargetRadius() ** 2;
    let distance = Infinity;
    // Resolve expanded targets geometrically on press, independent of SVG paint order.
    for (const pad of geometry().pads) {
      const center = padTargetPoint(pad);
      if (!center.visible) continue;
      const candidate = (center.x - point.x) ** 2 + (center.y - point.y) ** 2;
      if (candidate > radiusSquared) continue;
      if (
        !nearest ||
        candidate < distance - 1e-6 ||
        (Math.abs(candidate - distance) <= 1e-6 && pad.id < nearest.id)
      ) {
        nearest = pad;
        distance = candidate;
      }
    }
    return nearest;
  };
  let cursorFrame: number | undefined;
  let pendingCursor: { x: number; y: number } | null = null;
  const clearCursorFrame = () => {
    if (cursorFrame !== undefined) cancelAnimationFrame(cursorFrame);
    cursorFrame = undefined;
    pendingCursor = null;
  };
  const cancelGestures = () => {
    const ids = gestures.ids;
    gestures.cancel();
    deviceDrag = undefined;
    clearCursorFrame();
    for (const id of ids) if (element?.hasPointerCapture(id)) element.releasePointerCapture(id);
  };
  createEffect(
    on(
      () => [props.routing, props.movingDevice, props.mode, props.activeLayerId, props.exploded],
      cancelGestures,
    ),
  );
  onMount(() => {
    const query = window.matchMedia?.("(pointer: coarse)");
    const change = () => setCoarsePointer(query?.matches ?? false);
    change();
    query?.addEventListener("change", change);
    onCleanup(() => query?.removeEventListener("change", change));
  });
  onCleanup(cancelGestures);
  const queueCursor = (point: { x: number; y: number }) => {
    pendingCursor = point;
    if (cursorFrame === undefined)
      cursorFrame = requestAnimationFrame(() => {
        cursorFrame = undefined;
        const current = pendingCursor;
        pendingCursor = null;
        if (!props.routing || gestures.active || !current) return;
        const hit = localPoint(current);
        if (hit) props.onCursor(hit);
      });
  };
  const orbit = (current: SpatialCamera, dx: number, dy: number): SpatialCamera => ({
    ...current,
    yaw: (current.yaw - dx * 0.006) % (Math.PI * 2),
    pitch: Math.max(-Math.PI / 2 + 0.05, Math.min(Math.PI / 2 - 0.05, current.pitch + dy * 0.006)),
  });
  return (
    <svg
      ref={(node) => {
        element = node;
      }}
      class="cs-pcb-viewport"
      role="img"
      aria-label={props.label}
      viewBox={`0 0 ${viewport().width} ${viewport().height}`}
      data-pcb-viewport
      data-routing={props.routing ? "true" : "false"}
      data-moving-device={props.movingDevice ? "true" : "false"}
      onContextMenu={(event) => event.preventDefault()}
      onWheel={(event) => {
        event.preventDefault();
        gestures.suppressClick();
        deviceDrag = undefined;
        const point = screenPoint(event);
        const delta =
          event.deltaY *
          (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport().height : 1);
        setCamera((current) =>
          zoomBoardCameraAt(
            current,
            viewport(),
            point,
            displayZ(activeZ()) * UNIT,
            Math.exp(-Math.max(-600, Math.min(600, delta)) * 0.0015),
          ),
        );
        if (props.routing && !gestures.active) queueCursor(point);
      }}
      onPointerDown={(event) => {
        if (event.button !== 0 && event.button !== 1 && event.button !== 2) return;
        const target = (event.target as Element).closest<SVGElement>(
          "[data-pad-id],[data-net-id],[data-device-id]",
        );
        event.preventDefault();
        clearCursorFrame();
        if (event.pointerType === "touch") setCoarsePointer(true);
        const pad = nearestPad(screenPoint(event));
        const deviceId =
          target?.dataset.deviceId && !target.dataset.padId
            ? target.dataset.deviceId
            : (pad?.deviceId ?? target?.dataset.deviceId);
        const primary =
          event.button === 0 &&
          !event.shiftKey &&
          !event.altKey &&
          !event.ctrlKey &&
          !event.metaKey;
        if (gestures.active) deviceDrag = undefined;
        else if (
          props.movingDevice &&
          !props.routing &&
          props.mode === "2d" &&
          primary &&
          deviceId === props.selectedDeviceId
        ) {
          const grab = localPoint(screenPoint(event));
          const device = (props.preview ?? props.board).devices.find(
            (item) => item.id === deviceId,
          );
          if (grab && device)
            deviceDrag = {
              pointerId: event.pointerId,
              start: { x: event.clientX, y: event.clientY },
              grab,
              origin: device.positionMm,
            };
        }
        gestures.begin({
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          button: event.button,
          mode: props.mode,
          shift: event.shiftKey,
          alt: event.altKey,
          ctrl: event.ctrlKey,
          meta: event.metaKey,
          padId: pad?.id ?? target?.dataset.padId,
          netId: pad ? pad.netId : target?.dataset.netId,
          deviceId,
        });
        (element.parentElement as HTMLElement)?.focus({ preventScroll: true });
        element.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (deviceDrag?.pointerId === event.pointerId) {
          if (
            Math.hypot(event.clientX - deviceDrag.start.x, event.clientY - deviceDrag.start.y) <= 5
          )
            return;
          gestures.suppressClick();
          gestures.move(event.pointerId, { x: event.clientX, y: event.clientY });
          const point = localPoint(screenPoint(event));
          if (point)
            props.onDevicePosition?.({
              x: deviceDrag.origin.x + point.x - deviceDrag.grab.x,
              y: deviceDrag.origin.y + point.y - deviceDrag.grab.y,
            });
        } else if (gestures.active) {
          const motion = gestures.move(event.pointerId, { x: event.clientX, y: event.clientY });
          if (motion)
            setCamera((current) => {
              const moved = motion.pan
                ? panSpatialCamera(current, motion.dx, motion.dy, viewport())
                : orbit(current, motion.dx, motion.dy);
              return motion.zoom === 1
                ? moved
                : zoomBoardCameraAt(
                    moved,
                    viewport(),
                    screenPoint(
                      motion.anchor
                        ? { clientX: motion.anchor.x, clientY: motion.anchor.y }
                        : event,
                    ),
                    displayZ(activeZ()) * UNIT,
                    motion.zoom,
                  );
            });
        } else if (props.routing) {
          queueCursor(screenPoint(event));
        }
      }}
      onPointerUp={(event) => {
        const wasDeviceDrag = deviceDrag?.pointerId === event.pointerId;
        if (wasDeviceDrag) deviceDrag = undefined;
        const previous = gestures.end(event.pointerId);
        if (element.hasPointerCapture(event.pointerId))
          element.releasePointerCapture(event.pointerId);
        if (!previous || event.button !== 0) return;
        if (wasDeviceDrag) return;
        if (!props.routing && previous.deviceId) {
          if (previous.netId) props.onSelectNet(previous.netId);
          props.onSelectDevice?.(previous.deviceId);
          return;
        }
        if (!props.routing && previous.netId) props.onSelectNet(previous.netId);
        const point = localPoint(screenPoint(event));
        if (point) props.onPoint(point, previous.padId);
      }}
      onPointerCancel={cancelGestures}
      onLostPointerCapture={(event) => {
        if (gestures.ids.includes(event.pointerId)) cancelGestures();
      }}
      onPointerLeave={() => {
        if (!gestures.active) clearCursorFrame();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") cancelGestures();
      }}
    >
      <For each={drawing()}>
        {(primitive) => (
          <g
            data-net-id={primitive.netId}
            data-pad-id={primitive.padId}
            data-track-id={primitive.trackId}
            data-via-id={primitive.viaId}
            data-device-id={primitive.deviceId}
            data-device-selected={
              primitive.deviceId === props.selectedDeviceId ? "true" : undefined
            }
            class={primitive.kind === "label" ? "pointer-events-none" : undefined}
          >
            <Show when={primitive.path}>
              <path
                d={primitive.path}
                fill={primitive.fill}
                stroke={
                  primitive.deviceId === props.selectedDeviceId ? "#c9dec8" : primitive.stroke
                }
                stroke-width={
                  primitive.deviceId === props.selectedDeviceId ? 1.8 : primitive.strokeWidth
                }
                opacity={primitive.deviceId === props.selectedDeviceId ? 0.85 : primitive.opacity}
                stroke-dasharray={primitive.dash}
                fill-rule={primitive.fillRule ?? "nonzero"}
              >
                <title>{primitive.title}</title>
              </path>
            </Show>
            <Show when={props.mode !== "2d" && primitive.labelPoint}>
              {(point) => (
                <text x={point().x} y={point().y + 4} text-anchor="middle" class="cs-pcb-label">
                  {primitive.label}
                </text>
              )}
            </Show>
          </g>
        )}
      </For>
      <For each={geometry().pads}>
        {(pad) => {
          const point = () => padTargetPoint(pad);
          return (
            <Show when={padTargetsExposed() && point().visible}>
              <circle
                cx={point().x}
                cy={point().y}
                r={padTargetRadius()}
                fill="transparent"
                data-pad-id={pad.id}
                data-net-id={pad.netId}
                data-device-id={pad.deviceId}
                data-pcb-pad-target
              >
                <title>
                  {props.board.devices.find((device) => device.id === pad.deviceId)?.reference}.
                  {pad.packagePin}
                </title>
              </circle>
            </Show>
          );
        }}
      </For>
      <For each={geometry().pads}>
        {(pad) => (
          <Show when={props.mode === "2d"}>
            <text
              x={screen(pad.positionMm, activeZ()).x}
              y={screen(pad.positionMm, activeZ()).y - 20}
              text-anchor="middle"
              class="cs-pcb-label cs-pcb-pin-label"
            >
              {props.board.devices.find((device) => device.id === pad.deviceId)?.reference}.
              {pad.packagePin}
            </text>
          </Show>
        )}
      </For>
    </svg>
  );
}
