import { For, Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { Logic } from "@signal-foundry/simulator-js";
import { dispatchCanvasSupport, peerCursorStyle, probeEntries } from "./circuitCanvasModel";
import { componentCopy } from "../lib/componentCopy";

export function CircuitCanvasOverlays(props: {
  locale: LocaleId;
  empty: boolean;
  simRunning: boolean;
  simValues: Record<string, Logic>;
  peers: { clientID: number; name: string; color: string; x: number; y: number }[];
  camera: { x: number; y: number; zoom: number } | null;
  placeType: string;
  showPlaceHint: boolean;
}) {
  return (
    <>
      <Show when={props.empty}>
        <div
          class="pointer-events-none absolute inset-0 z-10 flex items-start justify-center p-4"
          data-canvas-empty-tip
        >
          <div class="pointer-events-auto max-w-sm rounded-lg border border-border bg-card px-4 py-3 text-xs leading-relaxed text-foreground shadow-sm">
            <h2 class="font-semibold">{t("canvas.startTitle", props.locale)}</h2>
            <p class="mt-1 text-muted-foreground">{t("canvas.startBody", props.locale)}</p>
            <button
              type="button"
              class="cs-btn cs-btn--ghost cs-btn--xs mt-2"
              data-canvas-empty-support-faq
              onClick={() => dispatchCanvasSupport("softlock")}
            >
              {t("common.help", props.locale)}
            </button>
          </div>
        </div>
      </Show>
      <Show when={props.simRunning}>
        <div class="probe-panel">
          <strong>{t("canvas.liveSignals", props.locale)}</strong>
          <ul>
            <For
              each={probeEntries(props.simValues)}
              fallback={<li>{t("canvas.noSignals", props.locale)}</li>}
            >
              {([node, val], index) => (
                <li>
                  <span class="probe-panel__signal" data-logic={val} aria-hidden="true" />
                  <span title={node}>
                    {t("canvas.signal", props.locale).replace("{n}", String(index() + 1))}
                  </span>
                  <span class="probe-panel__value">
                    {val} ·{" "}
                    {t(
                      val === "1"
                        ? "canvas.high"
                        : val === "0"
                          ? "canvas.low"
                          : val === "Z"
                            ? "canvas.floating"
                            : "canvas.unknown",
                      props.locale,
                    )}
                  </span>
                </li>
              )}
            </For>
          </ul>
          <p class="mt-2 text-xs text-muted-foreground">{t("canvas.toggleInput", props.locale)}</p>
        </div>
      </Show>
      <For each={props.peers}>
        {(p) => {
          if (!props.camera) return null;
          const cursor = peerCursorStyle(props.camera, p);
          return (
            <div
              class="peer-cursor"
              style={{
                "--peer-left": cursor.left,
                "--peer-top": cursor.top,
                "--peer-border": cursor["border-color"],
                "--peer-color": cursor.color,
              }}
            >
              {p.name}
            </div>
          );
        }}
      </For>
      <Show when={props.showPlaceHint}>
        <div class="cs-badge">
          {t("canvas.placeHint", props.locale).replace(
            "{name}",
            componentCopy(props.placeType, props.locale, {
              name: props.placeType.replace(/^C-/, ""),
            }).name,
          )}
        </div>
      </Show>
    </>
  );
}
