import { t, type LocaleId } from "../lib/i18n";

type HomeCrashNoticeProps = Readonly<{
  locale: LocaleId;
  message: string;
  onDismiss: () => void;
  onOpenSupport: () => void;
}>;

/** Recovery points to saved work and help before offering any destructive action. */
export function HomeCrashNotice(props: HomeCrashNoticeProps) {
  return (
    <aside class="cs-home-crash-notice" data-home-crash role="status">
      <strong>{t("home.crashTitle", props.locale)}</strong>
      <p>{t("home.crashSummary", props.locale)}</p>
      <div>
        <button
          type="button"
          class="cs-home-text-btn"
          data-home-crash-tip-support-faq
          onClick={props.onOpenSupport}
        >
          {t("home.crashTipSupport", props.locale)}
        </button>
        <button
          type="button"
          class="cs-home-text-btn"
          data-home-crash-dismiss
          onClick={props.onDismiss}
        >
          {t("home.crashDismiss", props.locale)}
        </button>
      </div>
      <details>
        <summary>{t("home.crashDetails", props.locale)}</summary>
        <p>{props.message.slice(0, 160)}</p>
      </details>
    </aside>
  );
}
