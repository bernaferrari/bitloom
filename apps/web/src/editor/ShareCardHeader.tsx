import { Badge } from "@signal-foundry/ui";
import { t, type LocaleId } from "../lib/i18n";
import { dispatchShareSupport, shareOfflineHint } from "./shareCardCopy";
import type { ShareCardProps } from "./ShareCard";

export function ShareCardHeader(props: ShareCardProps & { locale: LocaleId; shareText: string }) {
  return (
    <div class="rounded-md border border-border bg-card p-3">
      <div class="flex items-start justify-between gap-2">
        <div>
          <div class="text-[15px] font-semibold tracking-normal">{props.projectName}</div>
          <div class="mt-0.5 text-[12px] text-muted-foreground">{props.circuitName}</div>
        </div>
        <Badge variant="live">{t("share.badge", props.locale)}</Badge>
      </div>
      <p class="mt-3 font-mono text-[12px] leading-relaxed text-muted-foreground">
        {props.shareText}
      </p>
      <p class="mt-2 text-[12px] leading-snug text-muted-foreground" data-share-offline-hint>
        {shareOfflineHint(props.offlineHint, props.locale)}
      </p>
      <div
        class="mt-2 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[12px] leading-snug"
        data-share-tip
      >
        <div class="font-650 opacity-90" data-share-tip-goal>
          {t("share.tipGoal", props.locale)}
        </div>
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
    </div>
  );
}
