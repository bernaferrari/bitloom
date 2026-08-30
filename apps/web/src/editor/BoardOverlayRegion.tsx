import type { JSX } from "solid-js";

export type BoardOverlaySlot =
  | "canvas-meta"
  | "coach-left"
  | "coach-mode"
  | "coach-nav"
  | "coach-right"
  | "decision"
  | "metrics"
  | "mission"
  | "progress"
  | "tool-status";

const SLOT_CLASS: Record<BoardOverlaySlot, string> = {
  "canvas-meta": "cs-board-overlay-region--canvas-meta",
  "coach-left": "cs-board-overlay-region--coach-left",
  "coach-mode": "cs-board-overlay-region--coach-mode",
  "coach-nav": "cs-board-overlay-region--coach-nav",
  "coach-right": "cs-board-overlay-region--coach-right",
  decision: "cs-board-overlay-region--decision",
  metrics: "cs-board-overlay-region--metrics",
  mission: "cs-board-overlay-region--mission",
  progress: "cs-board-overlay-region--progress",
  "tool-status": "cs-board-overlay-region--tool-status",
};

export type BoardOverlayRegionProps = Readonly<{
  slot: BoardOverlaySlot;
  children: JSX.Element;
  class?: string;
}>;

/** A bounded semantic lane for board chrome; children never position themselves. */
export function BoardOverlayRegion(props: BoardOverlayRegionProps) {
  return (
    <div
      class={`cs-board-overlay-region ${SLOT_CLASS[props.slot]}${props.class ? ` ${props.class}` : ""}`}
      data-board-overlay-region={props.slot}
    >
      {props.children}
    </div>
  );
}
