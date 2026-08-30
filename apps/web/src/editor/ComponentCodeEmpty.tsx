import type { YComponent } from "@signal-foundry/collab";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function ComponentCodeEmpty(props: {
  locale: LocaleId;
  components: readonly YComponent[];
  onOpenSupport: () => void;
  onSelectComponent: (component: YComponent) => void;
  onOpenShare: () => void;
}) {
  return (
    <div class="rounded-md border border-border bg-background/40 p-3" data-code-empty>
      <div class="cs-panel-title">{t("chrome.componentCode", props.locale)}</div>
      <p class="mt-1.5 text-[12px] leading-relaxed text-muted-foreground" data-props-empty-hdl>
        {t("status.propsEmptyHdl", props.locale)}
      </p>
      <div class="mt-3 flex flex-col gap-1.5">
        <button
          type="button"
          class="cs-btn cs-btn--sm w-full"
          data-code-select-first
          disabled={props.components.length === 0}
          onClick={() => {
            const first = props.components[0];
            if (first) props.onSelectComponent(first);
          }}
        >
          {props.components.length
            ? t("empty.selectFirst", props.locale)
            : t("empty.boardEmpty", props.locale)}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--sm w-full"
          data-code-empty-support-faq
          onClick={props.onOpenSupport}
        >
          {t("empty.codeSupport", props.locale)}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--ghost cs-btn--sm w-full"
          data-code-open-share
          onClick={props.onOpenShare}
        >
          {t("rail.openShareExports", props.locale)}
        </button>
      </div>
    </div>
  );
}
