import { For } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { BoardWireHandleView } from "./BoardCanvasViewport";

export function BoardCanvasHandles(props: {
  locale: LocaleId;
  handles: readonly BoardWireHandleView[];
  onHandlePointerDown: (handle: BoardWireHandleView, event: PointerEvent) => void;
  onHandlePointerMove: (event: PointerEvent) => void;
  onHandlePointerUp: () => void;
  onHandleClick: (handle: BoardWireHandleView) => void;
  onHandleKeyDown: (handle: BoardWireHandleView, event: KeyboardEvent) => void;
}) {
  return (
    <For each={props.handles}>
      {(handle) => (
        <button
          type="button"
          class="cs-wire-reroute-handle"
          aria-label={t("wire.rerouteSegment", props.locale).replace(
            "{n}",
            String(handle.segmentIndex + 1),
          )}
          data-wire-reroute-handle={handle.segmentIndex}
          style={{
            "--handle-left": `${handle.screen.x}px`,
            "--handle-top": `${handle.screen.y}px`,
          }}
          onPointerDown={(event) => {
            props.onHandlePointerDown(handle, event);
          }}
          onPointerMove={props.onHandlePointerMove}
          onPointerUp={props.onHandlePointerUp}
          onPointerCancel={props.onHandlePointerUp}
          onClick={() => props.onHandleClick(handle)}
          onKeyDown={(event) => props.onHandleKeyDown(handle, event)}
        />
      )}
    </For>
  );
}
