import type { CircuitLayer, YComponent } from "@signal-foundry/collab";
import { For, Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  layerColor,
  layerDefaultId,
  layerDisplayName,
  layerMetaLine,
  layersActiveLabel,
  layersReversed,
} from "./layersPanelModel";

export function LayersPanelList(props: {
  locale: LocaleId;
  layers: readonly CircuitLayer[];
  activeLayerId: string;
  components: readonly YComponent[];
  onToggleLayerVisibility: (layerId: string) => void;
  onSelectLayer: (layerId: string) => void;
}) {
  return (
    <ul class="flex flex-col gap-1">
      <For each={layersReversed(props.layers)}>
        {(layer) => {
          const count = () =>
            props.components.filter((component) => layerDefaultId(component.layerId) === layer.id)
              .length;
          return (
            <li>
              <div
                class="flex items-center gap-1 rounded-xl border border-border/70 bg-black/20 p-1.5"
                classList={{ "ring-1 ring-sky-400/40": props.activeLayerId === layer.id }}
                data-layer-id={layer.id}
                data-layer-z={layer.z ?? 0}
              >
                <button
                  type="button"
                  class="h-7 w-7 shrink-0 rounded-lg border border-border/80"
                  data-layer-visibility={layer.id}
                  title={
                    layer.visible === false
                      ? t("layers.showFloor", props.locale)
                      : t("layers.hideFloor", props.locale)
                  }
                  style={{ background: layerColor(layer.visible, layer.color) }}
                  onClick={() => props.onToggleLayerVisibility(layer.id)}
                />
                <button
                  type="button"
                  class="min-w-0 flex-1 rounded-lg px-2 py-1 text-left"
                  data-layer-select={layer.id}
                  onClick={() => props.onSelectLayer(layer.id)}
                >
                  <div class="truncate text-[12px] font-600 text-foreground">
                    {layerDisplayName(
                      String(layer.name || layer.id),
                      t("layers.floorName", props.locale),
                    )}
                  </div>
                  <div class="font-mono text-[12px] text-muted-foreground">
                    {layerMetaLine(layer.id, layer.z, count())}
                  </div>
                </button>
                <Show when={props.activeLayerId === layer.id}>
                  <span class="pr-1 text-[12px] font-700 uppercase text-sky-300">
                    {layersActiveLabel(props.locale)}
                  </span>
                </Show>
              </div>
            </li>
          );
        }}
      </For>
    </ul>
  );
}
