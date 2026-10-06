import {
  BoardInteractionOverlays,
  type BoardInteractionOverlaysProps,
} from "./BoardInteractionOverlays";
import { CanvasWorkspaceSurface, type CanvasWorkspaceSurfaceProps } from "./CanvasWorkspaceSurface";

export type StudioBoardChromeProps = Readonly<{
  stampBanner: string | null;
  workspace: CanvasWorkspaceSurfaceProps;
  overlays: BoardInteractionOverlaysProps;
  debugMount?: HTMLElement | undefined;
}>;

export function StudioBoardChrome(props: StudioBoardChromeProps) {
  return (
    <>
      <CanvasWorkspaceSurface {...props.workspace} />
      <BoardInteractionOverlays
        {...props.overlays}
        stampBanner={props.stampBanner}
        debugMount={props.debugMount}
      />
    </>
  );
}
