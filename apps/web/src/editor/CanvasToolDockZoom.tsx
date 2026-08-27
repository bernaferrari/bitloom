import { Button } from "@signal-foundry/ui";
import { LucideMinus, LucidePlus } from "lucide-solid";
import { t, type LocaleId } from "../lib/i18n";

export function CanvasToolDockZoom(props: {
  locale: LocaleId;
  zoomLabel: string;
  onZoom: (direction: -1 | 1) => void;
  onResetZoom: () => void;
}) {
  return (
    <div
      data-canvas-controls
      class="cs-pill absolute bottom-4 right-4 z-20 flex items-center gap-0 p-1"
      aria-label={t("chrome.canvasControls", props.locale)}
    >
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
        class="min-w-12 px-1 text-center font-mono text-[12px] tabular-nums text-muted-foreground hover:text-foreground"
        onClick={props.onResetZoom}
        title={`${t("chrome.resetZoom", props.locale)} (0)`}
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
