import { Show } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import type { SequentialScoreControls as Controls } from "./sequentialScoreControlsModel";
import { scoreControlCopy } from "./scoreControlCopy";

export function SequentialScoreControls(props: {
  locale: LocaleId;
  controls: Controls;
  busy?: boolean | undefined;
}) {
  const enabled = () => props.controls.enable?.value === "1";
  const resetting = () => props.controls.reset?.value === "1";
  const copy = () => scoreControlCopy(props.locale);
  return (
    <div class="cs-score-controls" data-score-controls>
      <div class="cs-score-controls__buttons">
        <button
          type="button"
          class="cs-btn cs-score-controls__button"
          data-score-enable
          aria-pressed={enabled()}
          disabled={props.busy || !props.controls.enable}
          onClick={() => {
            if (props.controls.enable) props.controls.toggle(props.controls.enable.id);
          }}
        >
          <span class="cs-score-controls__signal">EN={props.controls.enable?.value ?? "—"}</span>
          <span>{enabled() ? copy().pause : copy().resume}</span>
        </button>
        <button
          type="button"
          class="cs-btn cs-score-controls__button"
          data-score-reset
          aria-pressed={resetting()}
          disabled={props.busy || !props.controls.reset}
          onClick={() => {
            if (props.controls.reset) props.controls.toggle(props.controls.reset.id);
          }}
        >
          <span class="cs-score-controls__signal">RESET={props.controls.reset?.value ?? "—"}</span>
          <span>{resetting() ? copy().releaseReset : copy().assertReset}</span>
        </button>
      </div>
      <p class="cs-score-controls__hint">{copy().hint}</p>
      <Show when={!props.controls.enable || !props.controls.reset}>
        <p class="cs-score-controls__hint" role="status">{copy().missing}</p>
      </Show>
    </div>
  );
}
