import { For } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { representationCopy } from "../lib/productModelCopy";
import { REPRESENTATION_MODES, type RepresentationMode } from "../lib/productLenses";

function representationModeFromValue(value: string): RepresentationMode {
  if (
    value === "structured_native" ||
    value === "imported_synthesizable" ||
    value === "behavioral_blackbox"
  ) {
    return value;
  }
  return "structured_native";
}

export function ComponentCodeRepMode(props: {
  locale: LocaleId;
  representationMode: RepresentationMode;
  onRepresentationModeChange: (mode: RepresentationMode) => void;
  onOpenSupport: () => void;
}) {
  const representationBlurb = () => {
    const mode = REPRESENTATION_MODES.find((entry) => entry.id === props.representationMode);
    return mode ? representationCopy(mode.id, props.locale, mode).blurb : "";
  };
  return (
    <div class="cs-rep-mode" title={t("rep.honestyTitle", props.locale)}>
      <span class="cs-rep-mode-kicker">{t("rep.kicker", props.locale)}</span>
      <select
        class="cs-fig-input"
        value={props.representationMode}
        onChange={(event) =>
          props.onRepresentationModeChange(representationModeFromValue(event.currentTarget.value))
        }
        aria-label={t("props.representation", props.locale)}
      >
        <For each={REPRESENTATION_MODES}>
          {(mode) => (
            <option value={mode.id}>{representationCopy(mode.id, props.locale, mode).title}</option>
          )}
        </For>
      </select>
      <p class="cs-rep-mode-blurb" data-rep-mode-blurb>
        {representationBlurb()}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs mt-1.5 w-full"
        data-code-support-faq
        onClick={props.onOpenSupport}
      >
        {t("code.supportFaq", props.locale)}
      </button>
    </div>
  );
}
