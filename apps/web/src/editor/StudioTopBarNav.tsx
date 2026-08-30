import { A } from "@solidjs/router";
import LucideHouse from "lucide-solid/icons/house";
import LucideRedo2 from "lucide-solid/icons/redo-2";
import LucideUndo2 from "lucide-solid/icons/undo-2";
import { uiText as t } from "../lib/i18n";
import { StudioCircuitSwitcher } from "./StudioCircuitSwitcher";
import type { StudioTopBarProps } from "./StudioTopBar";
import { studioRedoTitle, studioUndoTitle } from "./studioTopBarModel";

export function StudioTopBarNav(props: StudioTopBarProps) {
  return (
    <>
      <A
        href="/"
        class="cs-topbar-icon grid shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        aria-label={t("chrome.home", props.locale)}
        title={t("chrome.home", props.locale)}
      >
        <LucideHouse size={16} strokeWidth={1.8} aria-hidden="true" />
      </A>
      <StudioCircuitSwitcher {...props.circuitSwitcher} />
      <div class="mx-1 h-5 w-px bg-border" />
      <div class="flex items-center gap-0.5">
        <button
          type="button"
          class="cs-rail-btn cs-topbar-icon"
          data-undo
          title={studioUndoTitle(props.locale)}
          aria-label={t("chrome.undo", props.locale)}
          aria-keyshortcuts="Meta+Z Control+Z"
          disabled={!props.canUndo}
          onClick={props.onUndo}
        >
          <LucideUndo2 size={16} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button
          type="button"
          class="cs-rail-btn cs-topbar-icon"
          data-redo
          title={studioRedoTitle(props.locale)}
          aria-label={t("chrome.redo", props.locale)}
          aria-keyshortcuts="Meta+Shift+Z Control+Shift+Z"
          disabled={!props.canRedo}
          onClick={props.onRedo}
        >
          <LucideRedo2 size={16} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
