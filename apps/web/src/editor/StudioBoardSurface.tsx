import type { JSX } from "solid-js";

export type StudioBoardSurfaceProps = Readonly<{
  stampMode: boolean;
  wireMode: boolean;
  onPointerDown: (event: PointerEvent) => void;
  children: JSX.Element;
}>;

/** Owns board composition and stacking order without owning editor state. */
export function StudioBoardSurface(props: StudioBoardSurfaceProps) {
  return (
    <div
      class="absolute inset-0 overflow-hidden bg-canvas"
      data-board-surface
      data-stamp-mode={props.stampMode ? "1" : "0"}
      data-wire-mode={props.wireMode ? "1" : "0"}
      onPointerDown={props.onPointerDown}
    >
      {props.children}
    </div>
  );
}
