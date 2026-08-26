import { LucideEllipsis } from "lucide-solid";
import { t } from "../lib/i18n";
import { MoreCommandMenu } from "./EditorCommandMenus";
import { StudioSettingsPanel } from "./StudioSettingsPanel";
import type { StudioTopBarProps } from "./StudioTopBar";
import { studioMoreMenuId } from "./studioTopBarModel";

export function StudioTopBarMore(props: StudioTopBarProps) {
  return (
    <div class="relative">
      <button
        type="button"
        class="cs-rail-btn size-8"
        data-more-menu
        title={t("menu.more", props.locale)}
        aria-label={t("menu.more", props.locale)}
        aria-haspopup="menu"
        aria-controls={studioMoreMenuId()}
        aria-expanded={props.moreOpen}
        onClick={() => props.onMoreOpenChange(!props.moreOpen)}
      >
        <LucideEllipsis size={16} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <MoreCommandMenu
        open={props.moreOpen}
        locale={props.locale}
        aiEnabled={props.aiEnabled}
        onOpenChange={props.onMoreOpenChange}
        onCommand={props.onCommand}
      />
      <StudioSettingsPanel {...props.settings} />
    </div>
  );
}
