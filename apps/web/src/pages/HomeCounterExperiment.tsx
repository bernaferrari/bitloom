import { For } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import { homeExperimentCopy } from "./homeExperimentCopy";

/** A manual clock keeps cause and effect visible, with the same four-bit wrap as the workshop. */
export function HomeCounterExperiment(
  props: Readonly<{ locale: LocaleId; count: number; onPulse: () => void; onReset: () => void }>,
) {
  const copy = () => homeExperimentCopy(props.locale);
  return (
    <div class="cs-home-counter" data-home-counter>
      <p class="cs-home-experiment-hint">{copy().counterHint}</p>
      <div class="cs-home-counter__bits" aria-label={copy().bits}>
        <For each={[8, 4, 2, 1]}>
          {(weight) => (
            <div class="cs-home-bit" data-on={(props.count & weight) !== 0 ? "1" : "0"}>
              <span>{(props.count & weight) !== 0 ? "1" : "0"}</span>
              <small>{weight}</small>
            </div>
          )}
        </For>
      </div>
      <div class="cs-home-counter__readout">
        <div>
          <small>{copy().decimal}</small>
          <strong data-home-counter-value>{props.count}</strong>
        </div>
        <span aria-hidden="true">=</span>
        <div>
          <small>{copy().hexadecimal}</small>
          <strong>{props.count.toString(16).toUpperCase()}</strong>
        </div>
      </div>
      <div class="cs-home-counter__actions">
        <button
          type="button"
          class="cs-btn cs-btn--primary"
          data-home-counter-pulse
          onClick={props.onPulse}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            aria-hidden="true"
          >
            <path d="M2 16h5V8h6v8h5V8h4" />
          </svg>
          {copy().pulse}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--secondary"
          data-home-counter-reset
          disabled={props.count === 0}
          onClick={props.onReset}
        >
          {copy().reset}
        </button>
      </div>
      <p class="cs-home-experiment-status" role="status">
        {copy().state(props.count)}
      </p>
    </div>
  );
}
