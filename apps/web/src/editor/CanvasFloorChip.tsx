import type { CircuitLayer } from "@signal-foundry/collab";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { For, Show } from "solid-js";

export function CanvasFloorChip(props: {
  locale: LocaleId;
  activeLayerId: string;
  layers: readonly CircuitLayer[];
  onSelectLayer?: (id: string) => void;
}) {
  const activeLayer = () => props.layers.find((layer) => layer.id === props.activeLayerId);
  return (
    <div
      class="cs-floor-chip"
      data-active-floor={props.activeLayerId}
      data-active-floor-z={activeLayer()?.z ?? 0}
      data-multiple-layers={props.layers.length > 1 ? "true" : "false"}
      title={t("canvas.activeLayer", props.locale)}
    >
      <span
        class="cs-floor-chip__swatch"
        style={{ "--floor-color": activeLayer()?.color ?? "var(--info)" }}
        aria-hidden="true"
      />
      <span class="sr-only">{t("canvas.activeLayer", props.locale)}</span>
      <Show
        when={props.onSelectLayer}
        fallback={<span class="cs-floor-chip__name">{activeLayer()?.name ?? "Logic"}</span>}
      >
        <select
          aria-label={t("canvas.activeLayer", props.locale)}
          value={props.activeLayerId}
          class="cs-floor-chip__select"
          onChange={(event) => props.onSelectLayer?.(event.currentTarget.value)}
        >
          <For each={props.layers}>{(layer) => <option value={layer.id}>{layer.name}</option>}</For>
        </select>
      </Show>
    </div>
  );
}
