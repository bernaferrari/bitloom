import type { CircuitLayer } from "@signal-foundry/collab";
import { t, type LocaleId } from "../lib/i18n";
import { BoardOverlayRegion } from "./BoardOverlayRegion";

export function CanvasFloorChip(props: {
  locale: LocaleId;
  activeLayerId: string;
  layers: readonly CircuitLayer[];
}) {
  const activeLayer = () => props.layers.find((layer) => layer.id === props.activeLayerId);
  return (
    <BoardOverlayRegion slot="canvas-meta">
      <div
        class="cs-floor-chip"
        data-active-floor={props.activeLayerId}
        data-active-floor-z={activeLayer()?.z ?? 0}
        title={t("chrome.activeFloor", props.locale)}
      >
        <span
          class="cs-floor-chip__swatch"
          style={{ background: activeLayer()?.color ?? "#38bdf8" }}
          aria-hidden="true"
        />
        <span class="cs-floor-chip__name">{activeLayer()?.name ?? "Logic"}</span>
        <span class="cs-floor-chip__z">z={activeLayer()?.z ?? 0}</span>
      </div>
    </BoardOverlayRegion>
  );
}
