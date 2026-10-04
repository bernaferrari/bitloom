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
          <div class="truncate ui-text-13 font-semibold tracking-normal">
            {componentDisplayName(props.selected)}
          </div>
          <div class="font-mono text-xs text-muted-foreground">{props.selected.typeId}</div>
        </div>
        <div class="shrink-0">
          <Button variant="ghost" size="xs" data-code-copy onClick={props.onCopy}>
            {t("common.copy", props.locale)}
          </Button>
        </div>
      </div>
      <p class="text-xs leading-relaxed text-muted-foreground">
        {t("share.structuralPinView", props.locale)}
      </p>
    </>
  );
}
