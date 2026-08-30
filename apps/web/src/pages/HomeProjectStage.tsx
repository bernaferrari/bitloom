import type { LocaleId } from "../lib/i18n";
import { t } from "../lib/i18n";

/** Decorative circuit preview kept separate from launcher decisions and persistence. */
export function HomeProjectStage(props: Readonly<{ locale: LocaleId }>) {
  return (
    <section class="cs-home-stage" aria-hidden="true">
      <div class="cs-home-stage-frame">
        <div class="cs-home-stage-grid" />
        <div class="cs-home-stage-schematic">
          <div class="cs-hs-node cs-hs-in">A</div>
          <div class="cs-hs-wire" />
          <div class="cs-hs-node cs-hs-gate">
            <span class="cs-hs-tri" />
            <span class="cs-hs-bub" />
          </div>
          <div class="cs-hs-wire cs-hs-wire-on" />
          <div class="cs-hs-node cs-hs-out">Y</div>
        </div>
        <div class="cs-home-stage-device">
          <div class="cs-hs-glass">
            <i data-on="1" />
            <i data-on="1" />
          </div>
          <div class="cs-hs-key">A</div>
        </div>
        <div class="cs-home-stage-caption" data-home-stage-caption>
          {t("home.stageCaption", props.locale)}
        </div>
      </div>
    </section>
  );
}
