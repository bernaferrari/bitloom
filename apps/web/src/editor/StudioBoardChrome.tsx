import { Show } from "solid-js";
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
      <Show when={props.stampBanner}>
        <div
          class="cs-pill pointer-events-none absolute bottom-14 left-1/2 z-10 -translate-x-1/2 px-3 py-1.5 text-[12px] font-medium text-primary"
          data-blueprint-stamp-banner
        >
          {props.stampBanner}
        </div>
      </Show>
      <CanvasWorkspaceSurface {...props.workspace} />
      <BoardInteractionOverlays {...props.overlays} />
    </>
  );
}
