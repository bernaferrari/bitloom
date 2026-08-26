import { For, Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import type { Logic } from "@signal-foundry/simulator-js";
import { dispatchCanvasSupport, peerCursorStyle, probeEntries } from "./circuitCanvasModel";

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
              <div class="pointer-events-auto rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-[12px] leading-snug text-sky-50/95 shadow-lg">
                <p>{t("canvas.tipEmpty", props.locale)}</p>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mt-1.5 w-full"
                  data-canvas-empty-support-faq
                  onClick={() => dispatchCanvasSupport("softlock")}
                >
                  {t("canvas.emptySupport", props.locale)}
                </button>
              </div>
            </div>
          </Show>
          <Show when={props.simRunning}>
            <div class="probe-panel" aria-live="polite">
              <strong>{t("canvas.probesTitle", props.locale)}</strong>
              <ul>
                <For each={probeEntries(props.simValues)}>
                  {([node, val]) => (
                    <li>
                      <code>{node}</code> = <span data-logic={val}>{val}</span>
                    </li>
                  )}
                </For>
              </ul>
              <p class="cs-muted" style={{ "font-size": "0.75rem" }}>
                {t("canvas.clickInputToggle", props.locale)}
              </p>
            </div>
          </Show>
          <For each={props.peers}>
            {(p) => {
              if (!props.camera) return null;
              return (
                <div
                  class="peer-cursor"
                  style={peerCursorStyle(props.camera, p)}
                >
                  {p.name}
                </div>
              );
            }}
          </For>
          <Show when={props.showPlaceHint}>
            <div class="canvas-hint cs-badge">Click to place {props.placeType}</div>
          </Show>
    </>
  );
}
