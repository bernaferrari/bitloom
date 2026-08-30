import type { YComponent } from "@signal-foundry/collab";
import { Button } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { componentDisplayName } from "./labels";

export function ComponentCodeHeader(props: {
  locale: LocaleId;
  selected: YComponent;
  onCopy: () => void | Promise<void>;
}) {
  return (
    <>
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <div class="truncate text-[13px] font-semibold tracking-normal">
            {componentDisplayName(props.selected)}
          </div>
          <div class="font-mono text-[12px] text-muted-foreground">{props.selected.typeId}</div>
        </div>
        <Button
          variant="ghost"
          size="xs"
          class="h-7 shrink-0 px-2 text-[12px]"
          data-code-copy
          onClick={props.onCopy}
        >
          {t("common.copy", props.locale)}
        </Button>
      </div>
      <p class="text-[12px] leading-relaxed text-muted-foreground">
        {t("share.structuralPinView", props.locale)}
      </p>
    </>
  );
}
