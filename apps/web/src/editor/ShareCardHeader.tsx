import { Badge } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { dispatchShareSupport, shareOfflineHint } from "./shareCardCopy";
import type { ShareCardProps } from "./ShareCard";

export function ShareCardHeader(props: ShareCardProps & { locale: LocaleId; shareText: string }) {
  return (
    <div class="cs-share-card-header">
      <div class="flex items-start justify-between gap-2">
        <div>
          <div class="cs-share-project-name">{props.projectName}</div>
          <div class="cs-share-circuit-name">{props.circuitName}</div>
        </div>
        <Badge variant="live">{t("share.badge", props.locale)}</Badge>
      </div>
      <p class="cs-share-counts">{props.shareText}</p>
      <p class="cs-share-offline-hint" data-share-offline-hint>
        {shareOfflineHint(props.offlineHint, props.locale)}
      </p>
      <details class="cs-share-tip mt-2" data-share-tip>
        <summary class="font-650" data-share-tip-goal>
          {t("share.tipGoal", props.locale)}
        </summary>
        <div class="cs-share-tip__body">
          <div class="opacity-85" data-share-tip-blurb>
            {t("share.tipBlurb", props.locale)}
          </div>
          <button
            type="button"
            class="cs-btn cs-btn--xs mt-1.5 w-full"
            data-share-support-faq
            onClick={() => dispatchShareSupport("progress")}
          >
            {t("share.supportFaq", props.locale)}
          </button>
        </div>
      </details>
    </div>
  );
}
