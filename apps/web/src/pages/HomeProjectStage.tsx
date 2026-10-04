import { Show, createSignal } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import { t } from "../lib/i18n";
import { HomeCounterExperiment } from "./HomeCounterExperiment";
import { homeExperimentCopy } from "./homeExperimentCopy";

/** A reversible first experiment: the preview's output is always the inverse of its input. */
export function HomeProjectStage(props: Readonly<{ locale: LocaleId }>) {
  const [inputOn, setInputOn] = createSignal(false);
  const [count, setCount] = createSignal(0);
  const [experiment, setExperiment] = createSignal<"inverter" | "counter">("inverter");
  const copy = () => homeExperimentCopy(props.locale);
  return (
    <section class="cs-home-stage" aria-labelledby="home-preview-title" data-home-preview>
      <div class="cs-home-stage-frame">
        <div class="cs-home-stage-grid" aria-hidden="true" />
        <div class="cs-home-stage-intro">
          <h2 id="home-preview-title">{t("home.previewTitle", props.locale)}</h2>
          <div class="cs-home-experiment-switch" role="group" aria-label={copy().choose}>
            <button
              type="button"
              aria-pressed={experiment() === "inverter"}
              onClick={() => setExperiment("inverter")}
            >
              {copy().inverter}
            </button>
            <button
              type="button"
              data-home-counter-select
              aria-pressed={experiment() === "counter"}
              onClick={() => setExperiment("counter")}
            >
              {copy().counter}
            </button>
          </div>
        </div>
        <Show
          when={experiment() === "inverter"}
          fallback={
            <HomeCounterExperiment
              locale={props.locale}
              count={count()}
              onPulse={() => setCount((value) => (value + 1) % 16)}
              onReset={() => setCount(0)}
            />
          }
        >
          <p class="cs-home-experiment-hint">{t("home.previewHint", props.locale)}</p>
          <div class="cs-home-stage-schematic">
            <button
              type="button"
              class="cs-hs-node cs-hs-in"
              data-home-preview-toggle
              data-on={inputOn() ? "1" : "0"}
              aria-label={t("home.previewToggle", props.locale)}
              aria-pressed={inputOn()}
              onClick={() => setInputOn((value) => !value)}
            >
              A = {inputOn() ? "1" : "0"}
            </button>
            <div class="cs-hs-wire" classList={{ "cs-hs-wire-on": inputOn() }} aria-hidden="true" />
            <div class="cs-hs-node cs-hs-gate" aria-hidden="true">
              <svg
                width="56"
                height="48"
                viewBox="0 0 56 48"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                aria-hidden="true"
              >
                <path d="M8 8v32l29-16Z" />
                <circle cx="42" cy="24" r="4" />
              </svg>
              <span class="cs-hs-caption">NOT</span>
            </div>
            <div
              class="cs-hs-wire"
              classList={{ "cs-hs-wire-on": !inputOn() }}
              aria-hidden="true"
            />
            <div
              class="cs-hs-node cs-hs-out"
              data-home-preview-output
              data-on={inputOn() ? "0" : "1"}
              aria-hidden="true"
            >
              Y = {inputOn() ? "0" : "1"}
            </div>
          </div>
          <p class="cs-home-stage-caption" data-home-stage-caption role="status">
            {t(inputOn() ? "home.previewLightOff" : "home.previewLightOn", props.locale)}
          </p>
        </Show>
      </div>
    </section>
  );
}
