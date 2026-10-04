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
      <div class="text-xs font-700 uppercase tracking-wide text-muted-foreground">
        {t("history.title", props.locale)}
      </div>
      <p class="text-xs leading-snug text-muted-foreground" data-history-help>
        {t("history.help", props.locale)}
      </p>
      <p class="mb-2 text-xs leading-snug text-muted-foreground" data-history-tip>
        {t("settings.historyTip", props.locale)}
      </p>
      <div class="grid">
        <Button variant="ghost" size="md" data-history-support-faq onClick={props.onOpenSupport}>
          <span class="whitespace-normal">{t("history.supportFaq", props.locale)}</span>
        </Button>
      </div>
      <div class="flex gap-1.5">
        <input
          class="min-h-11 min-w-0 flex-1 rounded-lg border border-border bg-background/55 px-2.5 text-base placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground/60 md:text-sm"
          aria-label={t("versions.namePlaceholder", props.locale)}
          placeholder={t("versions.namePlaceholder", props.locale)}
          value={props.name}
          onInput={(event) => props.onNameChange(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.isComposing || event.repeat) return;
            event.preventDefault();
            event.stopPropagation();
            props.onSave();
          }}
        />
        <div class="shrink-0">
          <Button size="md" onClick={props.onSave}>
            {t("common.save", props.locale)}
          </Button>
        </div>
      </div>
    </div>
  );
}
