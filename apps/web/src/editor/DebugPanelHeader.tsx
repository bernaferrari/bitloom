import { Badge, Button } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function DebugPanelHeader(props: { locale: LocaleId; onClose: () => void }) {
  return (
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <div id="debug-panel-title" class="text-[13px] font-semibold tracking-normal">
          {t("debug.title", props.locale)}
        </div>
        <Badge variant="live">{t("debug.whyBadge", props.locale)}</Badge>
      </div>
      <Button variant="ghost" size="xs" onClick={() => props.onClose()}>
        {t("debug.close", props.locale)}
      </Button>
    </div>
  );
}
