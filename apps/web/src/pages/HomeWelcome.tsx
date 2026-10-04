import type { LocaleId } from "../lib/i18n";
import { t } from "../lib/i18n";
import { playerBrand } from "../lib/brand";
import { AccessibleModal } from "../components/AccessibleModal";

type HomeWelcomeProps = Readonly<{
  open: boolean;
  locale: LocaleId;
  inertTarget: () => HTMLElement | null | undefined;
  restoreFocus: () => HTMLElement | null | undefined;
  onDismiss: () => void;
  onStartPlay: () => void;
  onOpenSupport: () => void;
}>;

/** The first-run decision: one primary launch, with quiet escape and help paths. */
export function HomeWelcome(props: HomeWelcomeProps) {
  return (
    <AccessibleModal
      open={props.open}
      label={t("home.welcomeAria", props.locale)}
      inertTarget={props.inertTarget}
      restoreFocus={props.restoreFocus}
      onDismiss={props.onDismiss}
      overlayClass="cs-welcome-overlay"
      dialogClass="cs-welcome-dialog"
    >
      <div class="cs-welcome" data-first-run>
        <div class="cs-welcome-copy">
          <div class="cs-welcome-brand">{playerBrand(props.locale).name}</div>
          <h2>{t("welcome.playTitle", props.locale)}</h2>
          <p>{t("welcome.playBody", props.locale)}</p>

          <button
            type="button"
            class="cs-btn cs-btn--primary cs-btn--lg cs-welcome-primary"
            data-welcome-start-play
            onClick={props.onStartPlay}
          >
            {t("welcome.startPlay", props.locale)}
            <span aria-hidden="true">→</span>
          </button>

          <div class="cs-welcome-links">
            <button
              type="button"
              class="cs-home-text-btn"
              data-welcome-browse
              onClick={props.onDismiss}
            >
              {t("welcome.browse", props.locale)}
            </button>
            <button
              type="button"
              class="cs-home-text-btn"
              data-welcome-tip-support-faq
              onClick={props.onOpenSupport}
            >
              {t("home.welcomeTipSupport", props.locale)}
            </button>
          </div>
        </div>

        <div class="cs-welcome-preview" data-welcome-tip>
          <div class="cs-welcome-preview-head">
            <span>{t("welcome.firstLight", props.locale)}</span>
            <span>5–8 min</span>
          </div>
          <div class="cs-welcome-circuit" data-direct="true" aria-hidden="true">
            <span class="cs-welcome-pin">A</span>
            <i data-live="true" />
            <span class="cs-welcome-lamp">Y</span>
          </div>
          <ol>
            <li>
              <span>1</span>
              {t("play.stepConnect", props.locale)}
            </li>
            <li>
              <span>2</span>
              {t("play.stepPredict", props.locale)}
            </li>
            <li>
              <span>3</span>
              {t("play.stepRun", props.locale)}
            </li>
          </ol>
          <p data-welcome-tip-goal>{t("play.goal", props.locale)}</p>
          <p data-welcome-tip-blurb>{t("play.evidence", props.locale)}</p>
        </div>
      </div>
    </AccessibleModal>
  );
}
