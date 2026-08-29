import { Show } from "solid-js";
import {
  CanvasCollaborationOverlay,
  type CanvasCollaborationOverlayProps,
} from "./CanvasCollaborationOverlay";
import { CanvasMetricsHud, type CanvasMetricsHudProps } from "./CanvasMetricsHud";
import { CanvasMissionOverlay, type CanvasMissionOverlayProps } from "./CanvasMissionOverlay";
import { DebugPanel, type DebugPanelProps } from "./DebugPanel";
import {
  SelectionContextMenu,
  SelectionToolbar,
  type SelectionContextMenuProps,
  type SelectionToolbarProps,
} from "./EditorCommandMenus";
import { BoardThroughputHud, type BoardThroughputHudProps } from "./BoardThroughputHud";

export type BoardInteractionOverlaysProps = Readonly<{
  debug: DebugPanelProps;
  collaboration: CanvasCollaborationOverlayProps;
  selectionToolbar: SelectionToolbarProps;
  selectionMenu: SelectionContextMenuProps;
  wireHint: Readonly<{
    visible: boolean;
    valid: boolean;
    left: number;
    top: number;
    label: string;
  }>;
  mission: CanvasMissionOverlayProps;
  metrics: CanvasMetricsHudProps;
  throughput: BoardThroughputHudProps;
  toolHints: Readonly<{
    placementVisible: boolean;
    wireVisible: boolean;
    wireActive: boolean;
    placementLabel: string;
    wireActiveLabel: string;
    wireIdleLabel: string;
  }>;
}>;

/**
 * Composes board-facing inspection and interaction chrome. The editor owner
 * still supplies every callback and derived value; this module only defines
 * their visual order and overlay stacking.
 */
export function BoardInteractionOverlays(props: BoardInteractionOverlaysProps) {
  return (
    <>
      <DebugPanel {...props.debug} />
      <CanvasCollaborationOverlay {...props.collaboration} />
      <SelectionToolbar {...props.selectionToolbar} />
      <SelectionContextMenu {...props.selectionMenu} />
      <Show when={props.wireHint.visible}>
        <div
          class="cs-wire-hint"
          classList={{ "is-valid": props.wireHint.valid, "is-invalid": !props.wireHint.valid }}
          style={{ left: `${props.wireHint.left + 14}px`, top: `${props.wireHint.top + 14}px` }}
          role="status"
          aria-live="polite"
          data-wire-connection-hint
        >
          {props.wireHint.label}
        </div>
      </Show>
      <CanvasMissionOverlay {...props.mission} />
      <CanvasMetricsHud {...props.metrics} />
      <BoardThroughputHud {...props.throughput} />
      <Show when={props.toolHints.placementVisible}>
        <div class="cs-pill pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 px-3 py-1.5 text-[12px] font-medium text-muted-foreground">
          {props.toolHints.placementLabel}
        </div>
      </Show>
      <Show when={props.toolHints.wireVisible}>
        <div class="cs-pill pointer-events-none absolute bottom-[4.75rem] left-1/2 z-10 -translate-x-1/2 px-3 py-1.5 text-[12px] font-medium text-foreground/85 shadow-sm">
          {props.toolHints.wireActive
            ? props.toolHints.wireActiveLabel
            : props.toolHints.wireIdleLabel}
        </div>
      </Show>
    </>
  );
}
