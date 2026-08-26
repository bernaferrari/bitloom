import type { LocaleId } from "../lib/i18n";
import type { Logic } from "@signal-foundry/simulator-js";
import type { EditorTool } from "./tools";
import { CircuitCanvasPalette, CircuitCanvasToolbar } from "./CircuitCanvasChrome";
import { CircuitCanvasOverlays } from "./CircuitCanvasOverlays";
import { canvasAriaLabel } from "./circuitCanvasModel";

export function CircuitCanvasWorkspace(props: {
  locale: LocaleId;
  circuitName: string;
  chrome: Parameters<typeof CircuitCanvasToolbar>[0];
  empty: boolean;
  simRunning: boolean;
  simValues: Record<string, Logic>;
  peers: { clientID: number; name: string; color: string; x: number; y: number }[];
  camera: { x: number; y: number; zoom: number } | null;
  placeType: string;
  tool: EditorTool;
  canvasRef: (el: HTMLCanvasElement) => void;
  onPointerMove: (e: PointerEvent) => void;
  onPointerDown: (e: PointerEvent) => void;
  onKeyDown: (e: KeyboardEvent) => void;
}) {
  return (
    <div class="editor-root" onKeyDown={props.onKeyDown} tabindex={0}>
      <CircuitCanvasToolbar {...props.chrome} />
      <div class="editor-body">
        <CircuitCanvasPalette {...props.chrome} />
        <div class="canvas-wrap cs-panel relative">
          <CircuitCanvasOverlays
            locale={props.locale}
            empty={props.empty}
            simRunning={props.simRunning}
            simValues={props.simValues}
            peers={props.peers}
            camera={props.camera}
            placeType={props.placeType}
            showPlaceHint={props.tool === "place"}
          />
          <canvas
            ref={props.canvasRef}
            class="circuit-canvas"
            role="img"
            aria-label={canvasAriaLabel(props.circuitName)}
            onPointerMove={props.onPointerMove}
            onPointerDown={props.onPointerDown}
          />
        </div>
      </div>
    </div>
  );
}
