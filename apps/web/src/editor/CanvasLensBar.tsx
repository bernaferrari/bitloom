import LucideOrbit from "lucide-solid/icons/orbit";
import { For, onCleanup, onMount } from "solid-js";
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
  onMount(() => {
    const dismiss = (event: PointerEvent) => {
      if (disclosure?.open && event.target instanceof Node && !disclosure.contains(event.target))
        disclosure.open = false;
    };
    document.addEventListener("pointerdown", dismiss);
    onCleanup(() => document.removeEventListener("pointerdown", dismiss));
  });
  return (
    <details
      ref={disclosure}
      class="cs-lens-disclosure"
      data-escape-dismiss
      onKeyDown={(event) => {
        if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
          event.preventDefault();
          event.currentTarget.open = true;
          const buttons = Array.from(
            event.currentTarget.querySelectorAll<HTMLButtonElement>("button"),
          );
          const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
          const next =
            event.key === "Home"
              ? 0
              : event.key === "End" || (index < 0 && event.key === "ArrowUp")
                ? buttons.length - 1
                : (index + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
          buttons[next]?.focus();
        }
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary aria-label={t("lens.vizAria", props.locale)}>
        <LucideOrbit size={16} stroke-width={1.8} aria-hidden="true" />
        <span>{lensTitle(props.vizLens, props.locale)}</span>
      </summary>
      <div
        class="cs-lens-bar"
        role="toolbar"
        aria-orientation="vertical"
        aria-label={t("lens.vizAria", props.locale)}
      >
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
                disclosure?.querySelector("summary")?.focus();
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
