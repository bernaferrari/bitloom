import { Button } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function VersionHistoryHeader(props: {
  locale: LocaleId;
  name: string;
  onNameChange: (name: string) => void;
  onSave: () => void;
  onOpenSupport: () => void;
}) {
  return (
    <div class="space-y-2 border-b border-border p-3">
      <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
        {t("history.title", props.locale)}
      </div>
      <p class="text-[12px] leading-snug text-muted-foreground" data-history-help>
        {t("history.help", props.locale)}
      </p>
      <p class="mb-2 text-[12px] leading-snug text-muted-foreground" data-history-tip>
        {t("settings.historyTip", props.locale)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs w-full"
        data-history-support-faq
        onClick={props.onOpenSupport}
      >
        {t("history.supportFaq", props.locale)}
      </button>
      <div class="flex gap-1.5">
        <input
          class="h-8 min-w-0 flex-1 rounded-lg border border-border bg-black/20 px-2.5 text-[12px] outline-none placeholder:text-muted-foreground focus-visible:border-white/15"
          aria-label={t("versions.namePlaceholder", props.locale)}
          placeholder={t("versions.namePlaceholder", props.locale)}
          value={props.name}
          onInput={(event) => props.onNameChange(event.currentTarget.value)}
          onKeyDown={(event) => event.key === "Enter" && props.onSave()}
        />
        <Button size="sm" class="h-8 shrink-0" onClick={props.onSave}>
          {t("common.save", props.locale)}
        </Button>
      </div>
    </div>
  );
}
