import {
  BoardInteractionOverlays,
  type BoardInteractionOverlaysProps,
} from "./BoardInteractionOverlays";
import { CanvasWorkspaceSurface, type CanvasWorkspaceSurfaceProps } from "./CanvasWorkspaceSurface";

export type StudioBoardChromeProps = Readonly<{
  stampBanner: string | null;
  workspace: CanvasWorkspaceSurfaceProps;
  overlays: BoardInteractionOverlaysProps;
}>;

export function StudioBoardChrome(props: StudioBoardChromeProps) {
  return (
    <>
      <CanvasWorkspaceSurface {...props.workspace} />
      <BoardInteractionOverlays {...props.overlays} stampBanner={props.stampBanner} />
    </>
  );
}
