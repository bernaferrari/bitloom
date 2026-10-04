import { uiText as t, type LocaleId } from "../lib/i18n";
import type { AccessibleCircuitStructure } from "./workspace/accessibleStructure";
import { BoardCanvasHandles } from "./BoardCanvasHandles";
import { BoardCanvasStructure } from "./BoardCanvasStructure";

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
  onPointerDown: (event: PointerEvent) => void;
  onPointerUp: (event?: PointerEvent) => void;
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

export function BoardCanvasViewport(props: BoardCanvasViewportProps) {
  return (
    <>
      <p id="circuit-canvas-description" class="sr-only" aria-live="polite">
        {props.ariaDescription}
      </p>
      <BoardCanvasStructure
        locale={props.locale}
        circuitName={props.circuitName}
        structure={props.structure}
      />
      <canvas
        ref={(element) => {
          props.onCanvasRef(element);
        }}
        class="circuit-canvas absolute inset-0 size-full"
        data-cursor={props.cursor}
        tabindex={0}
        role="img"
        aria-label={t("status.circuitAria", props.locale).replace("{name}", props.circuitName)}
        aria-describedby="circuit-canvas-description"
        aria-controls="circuit-canvas-structure"
        onPointerDown={props.onPointerDown}
        onPointerUp={props.onPointerUp}
        onPointerCancel={props.onPointerUp}
        onPointerLeave={props.onPointerLeave}
        onWheel={props.onWheel}
        onContextMenu={props.onContextMenu}
        onDblClick={props.onDoubleClick}
      />
      <BoardCanvasHandles
        locale={props.locale}
        handles={props.handles}
        onHandlePointerDown={props.onHandlePointerDown}
        onHandlePointerMove={props.onHandlePointerMove}
        onHandlePointerUp={props.onHandlePointerUp}
        onHandleClick={props.onHandleClick}
        onHandleKeyDown={props.onHandleKeyDown}
      />
    </>
  );
}
