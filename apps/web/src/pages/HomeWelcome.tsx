import type { LocaleId } from "../lib/i18n";
import { t } from "../lib/i18n";
import { AccessibleModal } from "../components/AccessibleModal";

type HomeWelcomeProps = Readonly<{
  open: boolean;
  locale: LocaleId;
  inertTarget: () => HTMLElement | null | undefined;
  restoreFocus: () => HTMLElement | null | undefined;
  onDismiss: () => void;
  onStartCertification: () => void;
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
          <div class="cs-welcome-brand">Signal Foundry</div>
          <h2>{t("welcome.title", props.locale)}</h2>
          <p>{t("welcome.bodyShort", props.locale)}</p>

          <button
            type="button"
            class="cs-btn cs-btn--primary cs-btn--lg cs-welcome-primary"
            data-welcome-start-cert
            onClick={props.onStartCertification}
          >
            {t("welcome.startCert", props.locale)}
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

        <div class="cs-welcome-preview" data-welcome-tip aria-hidden="true">
          <div class="cs-welcome-preview-head">
            <span>{t("welcome.firstLesson", props.locale)}</span>
            <span>5–8 min</span>
          </div>
          <div class="cs-welcome-circuit">
            <span class="cs-welcome-pin">A</span>
            <i />
            <span class="cs-welcome-gate">NOT</span>
            <i data-live="true" />
            <span class="cs-welcome-lamp">Y</span>
          </div>
          <ol>
            <li>
              <span>1</span>
              {t("welcome.stepBuild", props.locale)}
            </li>
            <li>
              <span>2</span>
              {t("welcome.stepPredict", props.locale)}
            </li>
            <li>
              <span>3</span>
              {t("welcome.stepTest", props.locale)}
            </li>
          </ol>
          <p data-welcome-tip-goal>{t("home.welcomeTipGoal", props.locale)}</p>
          <p data-welcome-tip-blurb>{t("welcome.tipShort", props.locale)}</p>
        </div>
      </div>
    </AccessibleModal>
  );
}
