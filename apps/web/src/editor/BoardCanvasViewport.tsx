import { For } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import type { AccessibleCircuitStructure } from "./workspace/accessibleStructure";

export type BoardCanvasPoint = Readonly<{ x: number; y: number }>;

export type BoardWireHandleView = Readonly<{
  x: number;
  y: number;
  segmentIndex: number;
  wireId: string;
  points: readonly BoardCanvasPoint[];
  screen: BoardCanvasPoint;
}>;


export type BoardCanvasViewportProps = Readonly<{
  locale: LocaleId;
  circuitName: string;
  cursor: string;
  ariaDescription: string;
  structure?: AccessibleCircuitStructure;
  handles: readonly BoardWireHandleView[];
  onCanvasRef: (element: HTMLCanvasElement) => void;
  onPointerMove: (event: PointerEvent) => void;
  onPointerDown: (event: PointerEvent) => void;
  onPointerUp: () => void;
  onPointerLeave: () => void;
  onWheel: (event: WheelEvent) => void;
  onContextMenu: (event: MouseEvent) => void;
  onDoubleClick: (event: MouseEvent) => void;
  onHandlePointerDown: (handle: BoardWireHandleView, event: PointerEvent) => void;
  onHandlePointerMove: (event: PointerEvent) => void;
  onHandlePointerUp: () => void;
  onHandleClick: (handle: BoardWireHandleView) => void;
  onHandleKeyDown: (handle: BoardWireHandleView, event: KeyboardEvent) => void;
}>;

/**
 * Owns the accessible canvas element and keyboard/pointer reroute handles.
 * Document state and gesture commands stay in CircuitStudioApp; this component
 * only renders the viewport contract and forwards user input.
 */
export function BoardCanvasViewport(props: BoardCanvasViewportProps) {
  return (
    <>
      <p id="circuit-canvas-description" class="sr-only" aria-live="polite">
        {props.ariaDescription}
      </p>
      <div
        id="circuit-canvas-structure"
        class="sr-only"
        role="tree"
        aria-label={t("status.circuitAria", props.locale).replace("{name}", props.circuitName)}
        data-canvas-structure
      >
        <For each={props.structure?.nodes ?? []}>{(node) =>
          <div
            role="treeitem"
            aria-level="1"
            aria-selected={node.selected ? "true" : "false"}
            data-canvas-node={node.id}
          >
            {node.label || node.typeId} · {node.typeId.replace(/^C-/, "")} · {node.pinCount} pins
          </div>
        }</For>
      </div>
      <div role="status" data-canvas-wire-summary>
        {props.structure?.wireCount ?? 0} wires · {props.structure?.totalNodeCount ?? 0} components
        {props.structure?.truncated ? " · open Objects for the full tree" : ""}
      </div>
      <canvas
        ref={props.onCanvasRef}
        class="circuit-canvas absolute inset-0 size-full"
        data-cursor={props.cursor}
        tabindex={0}
        role="img"
        aria-label={t("status.circuitAria", props.locale).replace("{name}", props.circuitName)}
        aria-describedby="circuit-canvas-description"
        aria-controls="circuit-canvas-structure"
        onPointerMove={props.onPointerMove}
        onPointerDown={props.onPointerDown}
        onPointerUp={props.onPointerUp}
        onPointerLeave={props.onPointerLeave}
        onWheel={props.onWheel}
        onContextMenu={props.onContextMenu}
        onDblClick={props.onDoubleClick}
      />
      <For each={props.handles}>{(handle) =>
        <button
          type="button"
          class="cs-wire-reroute-handle"
          aria-label={t("wire.rerouteSegment", props.locale).replace("{n}", String(handle.segmentIndex + 1))}
          data-wire-reroute-handle={handle.segmentIndex}
          style={{ left: `${handle.screen.x}px`, top: `${handle.screen.y}px` }}
          onPointerDown={(event) => {
            props.onHandlePointerDown(handle, event);
          }}
          onPointerMove={props.onHandlePointerMove}
          onPointerUp={props.onHandlePointerUp}
          onPointerCancel={props.onHandlePointerUp}
          onClick={() => props.onHandleClick(handle)}
          onKeyDown={(event) => props.onHandleKeyDown(handle, event)}
        />
      }</For>
    </>
  );
}
