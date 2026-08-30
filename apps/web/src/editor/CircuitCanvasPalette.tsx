import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import type { CircuitCanvasChromeProps } from "./circuitCanvasChromeTypes";

export function CircuitCanvasPalette(props: CircuitCanvasChromeProps) {
  const localeId = () => props.localeId;
  return (
    <aside class="cs-panel palette" aria-label={t("canvas.paletteAria", localeId())}>
      <h2>{t("canvas.paletteTitle", localeId())}</h2>
      <p class="cs-muted" style={{ margin: "0 0 0.5rem", "font-size": "0.8rem" }}>
        {t("canvas.paletteP0", localeId())}
      </p>
      <p
        class="cs-muted"
        style={{ margin: "0 0 0.5rem", "font-size": "0.75rem" }}
        data-canvas-palette-tip
      >
        {t("canvas.tipPalette", localeId())}
      </p>
      <ul class="palette-list">
        <For each={props.palette}>
          {(item) => (
            <li>
              <button
                type="button"
                class="palette-item"
                aria-pressed={props.placeType === item.typeId}
                onClick={() => props.onPickPalette(item.typeId, item.name)}
              >
                <span class="palette-name">{item.name}</span>
                <span class="cs-muted palette-id">{item.typeId}</span>
              </button>
            </li>
          )}
        </For>
      </ul>
      <Show when={props.versions.length > 0}>
        <h2 style={{ "margin-top": "1rem" }}>{t("canvas.versionsTitle", localeId())}</h2>
        <ul class="palette-list">
          <For each={props.versions}>
            {(version) => (
              <li>
                <div class="palette-item" style={{ cursor: "default" }}>
                  <span class="palette-name">{version.name}</span>
                  <span class="cs-muted palette-id">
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
