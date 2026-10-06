import { Show } from "solid-js";
import { Portal } from "solid-js/web";
import {
  CanvasCollaborationOverlay,
  type CanvasCollaborationOverlayProps,
} from "./CanvasCollaborationOverlay";
import { type CanvasMetricsHudProps } from "./CanvasMetricsHud";
import { CanvasMissionOverlay, type CanvasMissionOverlayProps } from "./CanvasMissionOverlay";
import { DebugPanel, type DebugPanelProps } from "./DebugPanel";
import {
  SelectionContextMenu,
  SelectionToolbar,
  type SelectionContextMenuProps,
  type SelectionToolbarProps,
} from "./EditorCommandMenus";
import { type BoardThroughputHudProps } from "./BoardThroughputHud";
import { BoardMetricsDisclosure } from "./BoardMetricsDisclosure";
import { BoardOverlayRegion } from "./BoardOverlayRegion";

export type BoardInteractionOverlaysProps = Readonly<{
  debug: DebugPanelProps;
  debugMount?: HTMLElement | undefined;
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
  stampBanner?: string | null;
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
      <Show when={props.debugMount} fallback={<DebugPanel {...props.debug} />}>
        {(mount) => (
          <Portal mount={mount()}>
            <div class="pointer-events-auto">
              <DebugPanel {...props.debug} />
            </div>
          </Portal>
        )}
      </Show>
      <CanvasCollaborationOverlay {...props.collaboration} />
      <SelectionToolbar {...props.selectionToolbar} />
      <SelectionContextMenu {...props.selectionMenu} />
      <Show when={props.wireHint.visible}>
        <div
          class="cs-wire-hint"
          classList={{ "is-valid": props.wireHint.valid, "is-invalid": !props.wireHint.valid }}
          style={{
            "--wire-hint-left": `${props.wireHint.left + 14}px`,
            "--wire-hint-top": `${props.wireHint.top + 14}px`,
          }}
          role="status"
          aria-live="polite"
          data-wire-connection-hint
        >
          {props.wireHint.label}
        </div>
      </Show>
      <CanvasMissionOverlay {...props.mission} />
      <BoardOverlayRegion slot="metrics">
        <BoardMetricsDisclosure metrics={props.metrics} throughput={props.throughput} />
      </BoardOverlayRegion>
      <BoardOverlayRegion slot="tool-status">
        <div class="cs-board-overlay-stack cs-board-overlay-stack--tool-status" role="status">
          <Show when={props.stampBanner}>
            <div
              class="cs-pill px-3 py-1.5 text-xs font-medium text-primary"
              data-blueprint-stamp-banner
            >
              {props.stampBanner}
            </div>
          </Show>
          <Show when={props.toolHints.placementVisible}>
            <div class="cs-pill px-3 py-1.5 text-xs font-medium text-muted-foreground">
              {props.toolHints.placementLabel}
            </div>
          </Show>
          <Show when={props.toolHints.wireVisible}>
            <div class="cs-pill px-3 py-1.5 text-xs font-medium text-foreground/85 shadow-sm">
              {props.toolHints.wireActive
                ? props.toolHints.wireActiveLabel
                : props.toolHints.wireIdleLabel}
            </div>
          </Show>
        </div>
      </BoardOverlayRegion>
    </>
  );
}
