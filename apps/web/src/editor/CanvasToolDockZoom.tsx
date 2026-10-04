import { Button } from "@signal-foundry/ui";
import LucideMinus from "lucide-solid/icons/minus";
import LucidePlus from "lucide-solid/icons/plus";
import LucideScan from "lucide-solid/icons/scan";
import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function CanvasToolDockZoom(props: {
  locale: LocaleId;
  zoomLabel: string;
  onZoom: (direction: -1 | 1) => void;
  onResetZoom: () => void;
  onFrameSelection?: () => void;
}) {
  return (
    <div
      data-canvas-controls
      class="cs-canvas-zoom absolute bottom-4 right-4 z-20 flex items-center gap-0 p-1"
      role="group"
      aria-label={t("chrome.canvasControls", props.locale)}
    >
      <Show when={props.onFrameSelection}>
        <Button
          variant="ghost"
          size="icon-sm"
          data-zoom-fit
          aria-label={t("canvas.fit", props.locale)}
          title={t("canvas.fit", props.locale)}
          onClick={() => props.onFrameSelection?.()}
        >
          <LucideScan size={16} aria-hidden="true" />
        </Button>
      </Show>
      <Button
        variant="ghost"
        size="icon-sm"
        data-zoom-out
        aria-label={t("chrome.zoomOut", props.locale)}
        onClick={() => props.onZoom(-1)}
      >
        <LucideMinus size={16} aria-hidden="true" />
      </Button>
      <button
        type="button"
        class="cs-canvas-zoom__reset min-w-12 px-1 text-center font-mono text-xs tabular-nums text-muted-foreground"
        onClick={props.onResetZoom}
        aria-label={t("chrome.resetZoom", props.locale)}
        aria-keyshortcuts="0"
        title={`${t("chrome.resetZoom", props.locale)} (0)`}
        data-zoom-reset
      >
        {props.zoomLabel}
      </button>
      <Button
        variant="ghost"
        size="icon-sm"
        data-zoom-in
        aria-label={t("chrome.zoomIn", props.locale)}
        onClick={() => props.onZoom(1)}
      >
        <LucidePlus size={16} aria-hidden="true" />
      </Button>
    </div>
  );
}
