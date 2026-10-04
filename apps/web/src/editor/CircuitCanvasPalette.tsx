import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import type { CircuitCanvasChromeProps } from "./circuitCanvasChromeTypes";

export function CircuitCanvasPalette(props: CircuitCanvasChromeProps) {
  const localeId = () => props.localeId;
  return (
    <aside class="cs-panel" aria-label={t("canvas.paletteAria", localeId())}>
      <h2>{t("canvas.paletteTitle", localeId())}</h2>
      <p class="bg-muted palette-copy palette-copy--intro">{t("canvas.paletteP0", localeId())}</p>
      <p class="bg-muted palette-copy palette-copy--tip" data-canvas-palette-tip>
        {t("canvas.tipPalette", localeId())}
      </p>
      <ul>
        <For each={props.palette}>
          {(item) => (
            <li>
              <button
                type="button"
                aria-pressed={props.placeType === item.typeId}
                onClick={() => props.onPickPalette(item.typeId, item.name)}
              >
                <span>{item.name}</span>
                <span class="bg-muted">{item.typeId}</span>
              </button>
            </li>
          )}
        </For>
      </ul>
      <Show when={props.versions.length > 0}>
        <h2 class="palette-section-title">{t("canvas.versionsTitle", localeId())}</h2>
        <ul>
          <For each={props.versions}>
            {(version) => (
              <li>
                <div class="palette-item--readonly">
                  <span>{version.name}</span>
                  <span class="bg-muted">
                    {version.summary.components}c · {version.summary.wires}w
                  </span>
                </div>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </aside>
  );
}
