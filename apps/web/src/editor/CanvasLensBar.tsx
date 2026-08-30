import LucideOrbit from "lucide-solid/icons/orbit";
import { For } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { lensLegend, lensTitle } from "../lib/lensCopy";
import { VIZ_LENSES, type VizLens } from "../lib/productLenses";

export function CanvasLensBar(props: {
  locale: LocaleId;
  vizLens: VizLens;
  onVizLensChange: (lens: VizLens) => void;
  onAskWhy: () => void;
}) {
  let disclosure: HTMLDetailsElement | undefined;
  return (
    <details ref={disclosure} class="cs-lens-disclosure">
      <summary aria-label={t("lens.vizAria", props.locale)}>
        <LucideOrbit size={16} stroke-width={1.8} aria-hidden="true" />
        <span>{lensTitle(props.vizLens, props.locale)}</span>
      </summary>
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
              onClick={() => {
                props.onVizLensChange(lens.id);
                if (disclosure) disclosure.open = false;
              }}
            >
              {lensTitle(lens.id, props.locale)}
            </button>
          )}
        </For>
        <button
          type="button"
          class="cs-lens-btn cs-why-btn"
          title={t("lens.whyTitle", props.locale)}
          onClick={() => {
            props.onAskWhy();
            if (disclosure) disclosure.open = false;
          }}
          data-ask-why
        >
          {t("lens.why", props.locale)}
        </button>
      </div>
    </details>
  );
}
