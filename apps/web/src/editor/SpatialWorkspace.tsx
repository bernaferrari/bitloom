import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  onCleanup,
  onMount,
  Show,
} from "solid-js";
import type { CircuitLayer, YWire } from "@signal-foundry/collab";
import type { Scene } from "@signal-foundry/renderer";
import {
  SpatialCanvasRenderer,
  createSpatialCamera,
  orbitSpatialCamera,
  panSpatialCamera,
  zoomSpatialCamera,
  type SpatialEndpoint,
  type SpatialPick,
} from "@signal-foundry/renderer/spatial";
import type { LocaleId } from "../lib/i18n";
import {
  createSpatialGesture,
  spatialKeyAction,
  spatialWheelFactor,
  type SpatialMotion,
} from "./spatialInteraction";
import { spatialWorkspaceScene } from "./spatialWorkspaceScene";
import { spatialWorkspaceCopy } from "./spatialWorkspaceCopy";
import { SpatialWorkspaceChrome } from "./SpatialWorkspaceChrome";
import { createSpatialPartDrag } from "./spatialPartDrag";
import type { SpatialPartMove } from "./studioSpatialActions";
import {
  describeSpatialPick,
  sameSpatialPick,
  spatialHoverGeometryKey,
  withSpatialHover,
} from "./spatialHover";

export type SpatialPlacementResolver = (
  client: Readonly<{ x: number; y: number }>,
) => Readonly<{ x: number; y: number }> | null;

export type SpatialWorkspaceProps = Readonly<{
  active: boolean;
  mode: "2.5d" | "3d";
  locale: LocaleId;
  getScene: () => Scene | undefined;
  wires: () => readonly YWire[];
  layers: () => readonly CircuitLayer[];
  revisionKey: () => string;
  canMutate: boolean;
  onSelectPart: (id: string) => void;
  onSelectWire?: (id: string) => void;
  onClearSelection?: () => void;
  onToggleInput: (id: string) => void;
  onInspectPart: (id: string) => void;
  onConnectPins?: (from: SpatialEndpoint, to: SpatialEndpoint) => boolean;
  onCanMovePart?: (id: string) => boolean;
  onMoveParts?: (moves: readonly SpatialPartMove[]) => boolean;
  onStepClock?: () => void;
  clockStepPending?: boolean;
  onRunSimulation: () => void;
  simRunning?: boolean;
  onReturnTo2d: () => void;
  onOpenParts?: () => void;
  onActiveLayerChange?: (id: string) => void;
  onRegisterPlacement?: (resolver: SpatialPlacementResolver | null) => void;
  placing?: boolean;
  placeLabel?: string;
  activeLayerId: string;
  onPlacePart?: (world: Readonly<{ x: number; y: number }>) => boolean;
  setStatus?: (message: string) => void;
}>;

const EMPTY_SCENE: Scene = { components: [], wires: [], gridSize: 8 };

function isSharedDocumentShortcut(event: KeyboardEvent) {
  return event.metaKey || event.ctrlKey || event.key === "Delete" || event.key === "Backspace";
}

export function SpatialWorkspace(props: SpatialWorkspaceProps) {
  let canvas!: HTMLCanvasElement;
  let workspace!: HTMLElement;
  let hoverBubble: HTMLDivElement | undefined;
  let renderer: SpatialCanvasRenderer | undefined;
  let disposed = false;
  let queued = false;
  let previousMode = props.mode;
  let wasActive = false;
  let hoverFrame = 0;
  let hoverClearTimer: ReturnType<typeof setTimeout> | undefined;
  let hoverPoint: { x: number; y: number } | null = null;
  let hoverGeometry: string | null = null;
  let viewportSize = "";
  const fitted = new Set<SpatialWorkspaceProps["mode"]>();
  const gesture = createSpatialGesture();
  const descriptionId = createUniqueId();
  const hoverId = createUniqueId();
  const [hover, setHover] = createSignal<SpatialPick | null>(null, { equals: sameSpatialPick });
  const [hoverPosition, setHoverPosition] = createSignal({ x: 0, y: 0 });
  const [scene, setScene] = createSignal<Scene>(EMPTY_SCENE);
  const [origin, setOrigin] = createSignal<SpatialEndpoint | null>(null);
  const [message, setMessage] = createSignal("");
  const [error, setError] = createSignal(false);
  const partDrag = createSpatialPartDrag({
    getScene: () => props.getScene() ?? EMPTY_SCENE,
    canMovePart: (id) => props.canMutate && !!props.onMoveParts && !!props.onCanMovePart?.(id),
    screenToPlane: (point, layerId) => renderer?.screenToPlane(point, layerId) ?? null,
    selectPart: (id) => props.onSelectPart(id),
    commit: (moves) => {
      const committed = props.onMoveParts?.(moves) ?? false;
      if (!committed) notify(copy().moveRejected);
      return committed;
    },
    changed: () => {
      updateDragDiagnostics();
      queueSync();
    },
  });
  const copy = () => spatialWorkspaceCopy(props.locale);
  const hoverInfo = createMemo(() =>
    describeSpatialPick(scene(), hover(), props.locale, {
      canMovePart: (id) =>
        props.canMutate && !!props.onMoveParts && (props.onCanMovePart?.(id) ?? false),
      canConnectPins: props.canMutate && !!props.onConnectPins,
      canToggleInput: props.canMutate,
    }),
  );
  function keepHover() {
    if (hoverClearTimer !== undefined) clearTimeout(hoverClearTimer);
    hoverClearTimer = undefined;
  }
  function clearHover() {
    keepHover();
    if (hoverFrame) cancelAnimationFrame(hoverFrame);
    hoverFrame = 0;
    hoverPoint = null;
    hoverGeometry = null;
    if (!hover()) return;
    setHover(null);
    queueSync();
  }
  function queueHover(point: { x: number; y: number }) {
    hoverPoint = point;
    if (hoverFrame) return;
    hoverFrame = requestAnimationFrame(() => {
      hoverFrame = 0;
      const point = hoverPoint;
      hoverPoint = null;
      if (!point || !renderer || disposed || !props.active || props.placing || gesture.ids().length)
        return;
      const hit = renderer.pick(point, 6);
      // Give the pointer time to cross the gap into the readable tooltip.
      if (!hit && hover()) {
        hoverClearTimer ??= setTimeout(clearHover, 160);
        return;
      }
      keepHover();
      setHoverPosition({
        x: Math.min(Math.max(8, point.x + 14), Math.max(8, canvas.clientWidth - 240)),
        y: Math.min(Math.max(8, point.y + 18), Math.max(8, canvas.clientHeight - 78)),
      });
      hoverGeometry = spatialHoverGeometryKey(scene(), hit, props.layers());
      if (!sameSpatialPick(hit, hover())) {
        setHover(hit);
        queueSync();
      }
    });
  }
  const selected = () =>
    scene().components.find((component) => component.selected && !component.ghost);
  const originName = () => {
    const endpoint = origin();
    const part =
      endpoint && scene().components.find((component) => component.id === endpoint.componentId);
    const pin = part?.pins?.find((pin) => pin.id === endpoint?.pinId);
    return endpoint
      ? `${part?.label || part?.typeId || endpoint.componentId} · ${pin?.name || endpoint.pinId}`
      : "";
  };

  function clearGesture() {
    partDrag.cancel();
    for (const id of gesture.ids()) {
      try {
        if (canvas.hasPointerCapture?.(id)) canvas.releasePointerCapture(id);
      } catch {
        /* Already released. */
      }
    }
    gesture.clear();
  }
  function notify(text: string) {
    setMessage(text);
    props.setStatus?.(text);
  }
  function cancelWire() {
    setOrigin(null);
    notify(copy().cancelled);
  }
  function updateDragDiagnostics() {
    if (!canvas || !workspace || disposed) return;
    const attributes = {
      spatialDragState: partDrag.state(),
      spatialDragDelta: partDrag.delta() ? JSON.stringify(partDrag.delta()) : "",
    };
    Object.assign(canvas.dataset, attributes);
    Object.assign(workspace.dataset, attributes);
  }
  function updateDiagnostics() {
    if (!renderer || disposed) return;
    const projected = renderer.getProjectedPins();
    const attributes = {
      spatialCamera: JSON.stringify(renderer.getCamera()),
      spatialComponentCount: String(scene().components.filter((part) => !part.ghost).length),
      spatialWireCount: String(scene().wires.length),
      spatialPinPositions: JSON.stringify(projected.pins),
      spatialPinsTruncated: String(projected.truncated),
    };
    Object.assign(canvas.dataset, attributes);
    Object.assign(workspace.dataset, attributes);
    updateDragDiagnostics();
  }
  function fit(reset = false) {
    if (!renderer || !props.active) return;
    clearHover();
    if (partDrag.owns()) {
      clearGesture();
      synchronize();
    }
    if (reset) renderer.reset();
    else renderer.focus();
    updateDiagnostics();
  }
  function resize() {
    if (!renderer || disposed || !props.active) return;
    renderer.resize();
    const rect = canvas.getBoundingClientRect();
    const size = `${rect.width},${rect.height}`;
    if (size !== viewportSize) {
      clearHover();
      viewportSize = size;
    }
    if (
      !fitted.has(props.mode) &&
      scene().components.length &&
      rect.width > 40 &&
      rect.height > 40
    ) {
      renderer.focus();
      fitted.add(props.mode);
    }
    updateDiagnostics();
  }
  function synchronize() {
    if (!renderer || disposed) return;
    renderer.setActive(props.active);
    if (!props.active) {
      clearHover();
      clearGesture();
      setOrigin(null);
      wasActive = false;
      return;
    }
    if (props.mode !== previousMode) {
      clearHover();
      clearGesture();
      setOrigin(null);
      previousMode = props.mode;
    }
    if (props.placing) clearHover();
    if (props.placing && origin()) setOrigin(null);
    if (props.placing && partDrag.owns()) clearGesture();
    renderer.setMode(props.mode);
    const next = props.getScene() ?? EMPTY_SCENE;
    if (hover() && spatialHoverGeometryKey(next, hover(), props.layers()) !== hoverGeometry)
      clearHover();
    if (partDrag.owns()) {
      partDrag.reconcile(next);
      if (!partDrag.owns()) clearGesture();
    }
    setScene(next);
    renderer.setScene(
      withSpatialHover(
        partDrag.preview(
          spatialWorkspaceScene(next, props.wires(), props.layers(), props.activeLayerId, origin()),
        ),
        props.placing ? null : hover(),
      ),
    );
    resize();
    if (!wasActive) canvas.focus({ preventScroll: true });
    wasActive = true;
  }
  function queueSync() {
    if (queued || disposed) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      synchronize();
    });
  }
  createEffect(() => {
    void props.active;
    void props.mode;
    props.revisionKey();
    void props.activeLayerId;
    props.wires();
    props.layers();
    void props.placing;
    void props.canMutate;
    origin();
    queueSync();
  });
  onMount(() => {
    try {
      const initial = props.getScene() ?? EMPTY_SCENE;
      setScene(initial);
      renderer = new SpatialCanvasRenderer(
        canvas,
        createSpatialCamera(props.mode === "3d" ? "perspective" : "orthographic"),
        spatialWorkspaceScene(initial, props.wires(), props.layers(), props.activeLayerId, null),
      );
      renderer.setActive(props.active);
      props.onRegisterPlacement?.((client) => {
        if (!renderer || disposed || !props.active || !props.canMutate) return null;
        const rect = canvas.getBoundingClientRect();
        if (
          client.x < rect.left ||
          client.x > rect.right ||
          client.y < rect.top ||
          client.y > rect.bottom
        )
          return null;
        const hit = document.elementFromPoint?.(client.x, client.y);
        if (hit && hit !== canvas) return null;
        renderer.resize();
        return renderer.screenToPlane(
          renderer.clientToScreen(client.x, client.y),
          props.activeLayerId,
        );
      });
      const updateTheme = () =>
        renderer?.setTheme(document.documentElement.dataset.theme ?? "dark");
      updateTheme();
      const themeObserver = new MutationObserver(updateTheme);
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
      const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
      observer?.observe(canvas);
      window.addEventListener("resize", resize);
      onCleanup(() => {
        observer?.disconnect();
        themeObserver.disconnect();
        window.removeEventListener("resize", resize);
      });
      queueSync();
    } catch {
      setError(true);
    }
  });
  onCleanup(() => {
    disposed = true;
    props.onRegisterPlacement?.(null);
    clearHover();
    clearGesture();
    renderer?.destroy();
    renderer = undefined;
  });

  function moveCamera(motion: SpatialMotion) {
    clearHover();
    if (!renderer || !props.active) return;
    const rect = canvas.getBoundingClientRect();
    const camera =
      motion.kind === "orbit"
        ? orbitSpatialCamera(renderer.getCamera(), motion.dx, motion.dy)
        : panSpatialCamera(renderer.getCamera(), motion.dx, motion.dy, {
            width: Math.max(1, rect.width),
            height: Math.max(1, rect.height),
          });
    renderer.setCamera(motion.zoom ? zoomSpatialCamera(camera, motion.zoom) : camera);
    updateDiagnostics();
  }
  function activate(point: Readonly<{ x: number; y: number }>, radius: number) {
    if (!renderer || !props.active) return;
    if (props.placing) {
      const world = renderer.screenToPlane(point, props.activeLayerId);
      if (world && props.canMutate) props.onPlacePart?.(world);
      return;
    }
    const hit = renderer.pick(point, radius);
    canvas.dataset.spatialLastHit = workspace.dataset.spatialLastHit = JSON.stringify(hit);
    if (!hit) {
      props.onClearSelection?.();
      return;
    }
    if (hit.kind === "wire") {
      props.onSelectWire?.(hit.wireId);
      return;
    }
    props.onSelectPart(hit.componentId);
    if (hit.kind !== "pin" || !props.canMutate || !props.onConnectPins) return;
    const target = { componentId: hit.componentId, pinId: hit.pinId };
    const from = origin();
    if (!from) {
      setOrigin(target);
      notify(copy().chooseTarget);
      return;
    }
    if (from.componentId === target.componentId && from.pinId === target.pinId) {
      cancelWire();
      return;
    }
    if (props.onConnectPins(from, target)) {
      setOrigin(null);
      setMessage("");
    } else setMessage(copy().invalidTarget);
  }
  function pointerDown(event: PointerEvent) {
    event.stopPropagation();
    if (!props.active || !renderer) return;
    event.preventDefault();
    clearHover();
    setMessage("");
    canvas.focus({ preventScroll: true });
    const point = renderer.clientToScreen(event.clientX, event.clientY);
    const otherContact = gesture.ids().length > 0;
    gesture.begin(event.pointerId, point, event.pointerType, event.button);
    if (otherContact) partDrag.cancel();
    else if (event.button === 0 && !event.shiftKey && !props.placing && !origin()) {
      const hit = renderer.pick(point, event.pointerType === "touch" ? 9 : 6);
      if (hit?.kind === "component") partDrag.begin(event.pointerId, point, hit.componentId);
    }
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      /* Capture unavailable in older browsers. */
    }
  }
  function pointerMove(event: PointerEvent) {
    if (!props.active || !renderer) return;
    if (!gesture.ids().includes(event.pointerId)) {
      if (event.pointerType === "touch" || props.placing) return;
      queueHover(renderer.clientToScreen(event.clientX, event.clientY));
      return;
    }
    event.stopPropagation();
    event.preventDefault();
    const motion = gesture.move(
      event.pointerId,
      renderer.clientToScreen(event.clientX, event.clientY),
      props.mode,
      event.shiftKey,
    );
    if (partDrag.owns(event.pointerId)) {
      if (event.shiftKey) partDrag.cancel();
      else {
        partDrag.move(event.pointerId, renderer.clientToScreen(event.clientX, event.clientY));
        return;
      }
    }
    if (motion) moveCamera(motion);
  }
  function pointerUp(event: PointerEvent) {
    if (!renderer || !props.active || !gesture.ids().includes(event.pointerId)) return;
    event.stopPropagation();
    pointerMove(event);
    const body = partDrag.end(event.pointerId);
    const pick = gesture.end(event.pointerId);
    try {
      if (canvas.hasPointerCapture?.(event.pointerId))
        canvas.releasePointerCapture(event.pointerId);
    } catch {
      /* Already released. */
    }
    if (pick && !body) activate(pick, event.pointerType === "touch" ? 18 : 12);
  }
  function doubleClick(event: MouseEvent) {
    event.stopPropagation();
    event.preventDefault();
    if (!renderer || !props.active || props.placing) return;
    if (partDrag.owns()) {
      clearGesture();
      synchronize();
    }
    const hit = renderer.pick(renderer.clientToScreen(event.clientX, event.clientY));
    if (!hit || hit.kind === "wire") return;
    props.onSelectPart(hit.componentId);
    const part = scene().components.find((part) => part.id === hit.componentId);
    if (part?.typeId === "C-INPUT" && props.canMutate) {
      props.onToggleInput(part.id);
    } else props.onInspectPart(hit.componentId);
  }
  function keyDown(event: KeyboardEvent) {
    // Document shortcuts use the same command pipeline in every projection.
    if (isSharedDocumentShortcut(event)) {
      if (partDrag.owns()) clearGesture();
      return;
    }
    event.stopPropagation();
    if (!props.active || !renderer) return;
    const action = spatialKeyAction(
      event.key,
      props.mode,
      event.shiftKey,
      event.metaKey || event.ctrlKey || event.altKey,
    );
    if (!action) return;
    event.preventDefault();
    if (partDrag.owns()) {
      clearGesture();
      synchronize();
      if (action.kind === "escape") return;
    }
    if (action.kind === "orbit" || action.kind === "pan") moveCamera(action);
    else if (action.kind === "zoom") {
      clearHover();
      renderer.setCamera(zoomSpatialCamera(renderer.getCamera(), action.factor));
      updateDiagnostics();
    } else if (action.kind === "fit") fit();
    else if (action.kind === "reset") fit(true);
    else if (action.kind === "escape") {
      if (origin()) cancelWire();
      else if (gesture.ids().length) clearGesture();
      else if (hover()) clearHover();
      else props.onReturnTo2d();
    } else if (action.kind === "inspect" && selected()) props.onInspectPart(selected()!.id);
    else if (action.kind === "toggle" && selected()?.typeId === "C-INPUT" && props.canMutate)
      props.onToggleInput(selected()!.id);
  }

  return (
    <section
      ref={(element) => {
        workspace = element;
      }}
      class="cs-spatial-workspace"
      aria-label={copy().workspace}
      data-spatial-workspace="true"
      data-spatial-mode={props.mode}
      data-spatial-can-mutate={props.canMutate ? "true" : "false"}
      data-spatial-wire-origin={origin() ? JSON.stringify(origin()) : ""}
      onKeyDown={(event) => {
        if (!isSharedDocumentShortcut(event)) event.stopPropagation();
      }}
    >
      <p id={descriptionId} class="sr-only">
        {props.canMutate ? copy().keyboard : copy().readonlyKeyboard}{" "}
        {props.canMutate ? copy().touch : copy().readonlyTouch}{" "}
        {props.canMutate ? copy().connect : copy().readonly}
      </p>
      <canvas
        ref={(element) => {
          canvas = element;
        }}
        class="cs-spatial-canvas"
        tabindex={props.active ? 0 : -1}
        role="application"
        aria-label={`${copy().workspace} · ${props.mode}`}
        aria-describedby={hoverInfo() ? `${descriptionId} ${hoverId}` : descriptionId}
        data-spatial-mode={props.mode}
        data-placing={props.placing ? "true" : "false"}
        data-spatial-can-mutate={props.canMutate ? "true" : "false"}
        data-spatial-wire-origin={origin() ? JSON.stringify(origin()) : ""}
        data-spatial-hover={hover() ? JSON.stringify(hover()) : ""}
        style={{ "--cs-spatial-cursor": hoverInfo()?.cursor }}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerLeave={(event) => {
          if (event.relatedTarget instanceof Node && hoverBubble?.contains(event.relatedTarget))
            keepHover();
          else clearHover();
        }}
        onPointerUp={pointerUp}
        onPointerCancel={(event) => {
          if (!gesture.ids().includes(event.pointerId)) return;
          event.stopPropagation();
          partDrag.cancel();
          gesture.cancel(event.pointerId);
        }}
        onLostPointerCapture={(event) => {
          if (partDrag.owns(event.pointerId)) partDrag.cancel();
          gesture.cancel(event.pointerId);
        }}
        onDblClick={doubleClick}
        onKeyDown={keyDown}
        onContextMenu={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
        onWheel={(event) => {
          event.stopPropagation();
          event.preventDefault();
          if (props.active && renderer) {
            clearHover();
            if (partDrag.owns()) {
              clearGesture();
              synchronize();
            }
            renderer.setCamera(
              zoomSpatialCamera(
                renderer.getCamera(),
                spatialWheelFactor(event.deltaY, event.deltaMode),
              ),
            );
            updateDiagnostics();
          }
        }}
      />
      <Show when={!props.placing && hoverInfo()}>
        {(info) => (
          <div
            ref={(element) => {
              hoverBubble = element;
            }}
            id={hoverId}
            role="tooltip"
            class="cs-spatial-hover"
            onPointerEnter={keepHover}
            onPointerLeave={clearHover}
            style={{
              "--cs-spatial-hover-x": `${hoverPosition().x}px`,
              "--cs-spatial-hover-y": `${hoverPosition().y}px`,
            }}
          >
            <strong>{info().title}</strong>
            <span>{info().detail}</span>
          </div>
        )}
      </Show>
      <SpatialWorkspaceChrome
        locale={props.locale}
        mode={props.mode}
        simRunning={props.simRunning ?? false}
        canMutate={props.canMutate}
        hasParts={scene().components.some((part) => !part.ghost)}
        error={error()}
        originName={originName()}
        selected={selected()}
        message={message()}
        placing={props.placing ?? false}
        placeLabel={props.placeLabel ?? ""}
        onReturnTo2d={props.onReturnTo2d}
        onRunSimulation={props.onRunSimulation}
        {...(props.onStepClock ? { onStepClock: props.onStepClock } : {})}
        clockStepPending={props.clockStepPending ?? false}
        hasClock={scene().components.some(
          (part) =>
            part.typeId === "C-CLOCK" ||
            (part.typeId === "C-INPUT" && part.label.toUpperCase() === "CLK"),
        )}
        layers={props.layers()}
        activeLayerId={props.activeLayerId}
        {...(props.onOpenParts ? { onOpenParts: props.onOpenParts } : {})}
        {...(props.onActiveLayerChange ? { onActiveLayerChange: props.onActiveLayerChange } : {})}
        onFit={() => fit()}
        onReset={() => fit(true)}
        onCancelWire={cancelWire}
        onInspect={() => {
          if (selected()) props.onInspectPart(selected()!.id);
        }}
        onToggle={() => {
          if (props.canMutate && selected()) props.onToggleInput(selected()!.id);
        }}
      />
    </section>
  );
}

export default SpatialWorkspace;
