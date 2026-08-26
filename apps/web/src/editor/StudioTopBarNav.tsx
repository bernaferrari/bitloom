import { A } from "@solidjs/router";
import { LucideHouse, LucideRedo2, LucideUndo2 } from "lucide-solid";
import { t } from "../lib/i18n";
import { StudioCircuitSwitcher } from "./StudioCircuitSwitcher";
import type { StudioTopBarProps } from "./StudioTopBar";
import { studioRedoTitle, studioUndoTitle } from "./studioTopBarModel";

export function StudioTopBarNav(props: StudioTopBarProps) {
  return (
    <>
      <A
        href="/"
        class="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        aria-label={t("chrome.home", props.locale)}
        title={t("chrome.home", props.locale)}
      >
        <LucideHouse size={16} strokeWidth={1.8} aria-hidden="true" />
      </A>
      <StudioCircuitSwitcher {...props.circuitSwitcher} />
      <div class="mx-1 hidden h-5 w-px bg-border sm:block" />
      <div class="hidden items-center gap-0.5 sm:flex">
        <button
          type="button"
          class="cs-rail-btn size-8"
          data-undo
          title={studioUndoTitle(props.locale)}
          aria-label={t("chrome.undo", props.locale)}
          disabled={!props.canUndo}
          onClick={props.onUndo}
        >
          <LucideUndo2 size={16} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button
          type="button"
          class="cs-rail-btn size-8"
          data-redo
          title={studioRedoTitle(props.locale)}
          aria-label={t("chrome.redo", props.locale)}
          disabled={!props.canRedo}
          onClick={props.onRedo}
        >
          <LucideRedo2 size={16} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
