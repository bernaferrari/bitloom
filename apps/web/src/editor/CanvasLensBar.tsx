import { For } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import { lensLegend, lensTitle } from "../lib/lensCopy";
import { VIZ_LENSES, type VizLens } from "../lib/productLenses";

export function CanvasLensBar(props: {
  locale: LocaleId;
  vizLens: VizLens;
  onVizLensChange: (lens: VizLens) => void;
  onAskWhy: () => void;
}) {
  return (
    <div class="cs-lens-bar" role="toolbar" aria-label={t("lens.vizAria", props.locale)}>
      <span class="cs-lens-label">{t("lens.label", props.locale)}</span>
      <For each={VIZ_LENSES.filter((lens) => lens.stage === 1 || lens.stage === 2)}>
        {(lens) => (
          <button
            type="button"
            class="cs-lens-btn"
            title={lensLegend(lens.id, props.locale)}
            aria-pressed={props.vizLens === lens.id}
            data-viz-lens={lens.id}
            onClick={() => props.onVizLensChange(lens.id)}
          >
            {lensTitle(lens.id, props.locale)}
          </button>
        )}
      </For>
      <button
        type="button"
        class="cs-lens-btn cs-why-btn"
        title={t("lens.whyTitle", props.locale)}
        onClick={props.onAskWhy}
        data-ask-why
      >
        {t("lens.why", props.locale)}
      </button>
    </div>
  );
}
