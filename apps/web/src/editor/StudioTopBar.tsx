import type { LocaleId } from "../lib/i18n";
import type { MoreCommand } from "./EditorCommandMenus";
import type { StudioSettingsPanelProps } from "./StudioSettingsPanel";
import type { StudioCircuitSwitcherProps } from "./StudioCircuitSwitcher";
import { StudioTopBarNav } from "./StudioTopBarNav";
import { StudioTopBarTools } from "./StudioTopBarTools";
import type { JSX } from "solid-js";

export type StudioTopBarProps = Readonly<{
  locale: LocaleId;
  circuitSwitcher: StudioCircuitSwitcherProps;
  canUndo: boolean;
  canRedo: boolean;
  status: string;
  summaryStatus?: string;
  muted: boolean;
  moreOpen: boolean;
  aiEnabled: boolean;
  showShare?: boolean;
  viewSwitcher?: JSX.Element;
  settings: StudioSettingsPanelProps;
  onUndo: () => void;
  onRedo: () => void;
  onMuteChange: (muted: boolean) => void;
  onPause: () => void;
  onMoreOpenChange: (open: boolean) => void;
  onCommand: (command: MoreCommand) => void;
  onShare: () => void;
}>;

/** The persistent top workspace chrome; all state remains owned by Studio. */
export function StudioTopBar(props: StudioTopBarProps) {
  return (
    <div class="cs-studio-top pointer-events-none max-[700px]:left-3 max-[700px]:right-3 max-[700px]:translate-x-0 max-[700px]:max-w-none">
      <div class="pointer-events-auto min-w-0 flex-1">
        <header class="cs-float flex h-11 w-full min-w-0 items-center gap-1 px-1.5">
          <div class="cs-topbar-cluster cs-topbar-cluster--nav">
            <StudioTopBarNav {...props} />
          </div>
          <div class="cs-topbar-view">{props.viewSwitcher}</div>
          <div class="cs-topbar-cluster cs-topbar-cluster--tools">
            <StudioTopBarTools {...props} />
          </div>
        </header>
      </div>
    </div>
  );
}
