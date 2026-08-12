import type { LocaleId } from "../lib/i18n";
import { BoardCanvasViewport, type BoardCanvasViewportProps } from "./BoardCanvasViewport";
import { CanvasToolDock, type CanvasToolDockProps } from "./CanvasToolDock";

export type CanvasWorkspaceSurfaceProps = Readonly<{
  viewport: BoardCanvasViewportProps;
  dock: CanvasToolDockProps;
}>;

/** Composes the two interactive canvas controls without owning document state. */
export function CanvasWorkspaceSurface(props: CanvasWorkspaceSurfaceProps) {
  return (
    <>
      <CanvasToolDock {...props.dock} />
      <BoardCanvasViewport {...props.viewport} />
    </>
  );
}

export type { BoardCanvasViewportProps, CanvasToolDockProps, LocaleId };
