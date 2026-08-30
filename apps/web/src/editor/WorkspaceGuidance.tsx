import { Show } from "solid-js";
import { coachToastCopy } from "../lib/coachToastCopy";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { WorkspaceControllerTip, WorkspaceKeyboardTip } from "./WorkspaceGuidanceTips";

type DesktopInfo = { version?: string; platform?: string; userData?: string };

export type WorkspaceGuidanceProps = {
  locale: LocaleId;
  desktopInfo: DesktopInfo | null;
  keyboardTipVisible: boolean;
  controllerTipVisible: boolean;
  gamepadHintVisible: boolean;
  gamepadConnected: boolean;
  deckMode: boolean;
  controllerTip: boolean;
  onOpenDeckSupport: () => void;
  onDismissKeyboardTip: () => void;
  onDismissControllerTip: () => void;
};

export function WorkspaceGuidance(props: WorkspaceGuidanceProps) {
  return (
    <>
      <Show when={props.desktopInfo}>
        {(info) => (
          <div
            class="pointer-events-none absolute bottom-3 left-3 z-[20] rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[12px] font-600 text-emerald-100/95 backdrop-blur"
            data-desktop-badge
            title={
              info().userData
                ? `Crashes → ${info().userData}/crashes`
                : coachToastCopy("Offline desktop", props.locale)
            }
          >
            {t("chrome.offlineDesktop", props.locale)} · v{info().version ?? "dev"} ·{" "}
            {info().platform ?? "app"}
          </div>
        )}
      </Show>
      <Show when={props.keyboardTipVisible}>
        <WorkspaceKeyboardTip
          locale={props.locale}
          onOpenDeckSupport={props.onOpenDeckSupport}
          onDismiss={props.onDismissKeyboardTip}
        />
      </Show>
      <Show when={props.controllerTipVisible}>
        <WorkspaceControllerTip
          locale={props.locale}
          onOpenDeckSupport={props.onOpenDeckSupport}
          onDismiss={props.onDismissControllerTip}
        />
      </Show>
      <Show when={props.gamepadHintVisible}>
        <div
          class="pointer-events-none absolute bottom-3 left-1/2 z-30 -translate-x-1/2 rounded-full border border-border/70 bg-black/70 px-3 py-1 text-[12px] text-muted-foreground backdrop-blur"
          data-gamepad-hint
          role="status"
        >
          {props.deckMode && !props.gamepadConnected
            ? t("banner.deckHint", props.locale)
            : t("banner.controllerHint", props.locale)}
          <button
            type="button"
            class="pointer-events-auto ml-2 underline"
            data-gamepad-hint-support-faq
            onClick={props.onOpenDeckSupport}
          >
            {t("banner.gamepadSupport", props.locale)}
          </button>
          <Show when={props.controllerTip}>
            <button
              type="button"
              class="pointer-events-auto ml-2 underline"
              data-gamepad-hint-dismiss
              onClick={props.onDismissControllerTip}
            >
              {t("onboard.dismiss", props.locale)}
            </button>
          </Show>
        </div>
      </Show>
    </>
  );
}
