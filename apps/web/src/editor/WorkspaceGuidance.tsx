import { Show } from "solid-js";
import { coachToastCopy } from "../lib/coachToastCopy";
import { t, type LocaleId } from "../lib/i18n";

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
      <Show when={props.desktopInfo}>{(info) => (
        <div
          class="pointer-events-none absolute bottom-3 left-3 z-[20] rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[12px] font-600 text-emerald-100/95 backdrop-blur"
          data-desktop-badge
          title={info().userData ? `Crashes → ${info().userData}/crashes` : coachToastCopy("Offline desktop", props.locale)}
        >
          {t("chrome.offlineDesktop", props.locale)} · v{info().version ?? "dev"} · {info().platform ?? "app"}
        </div>
      )}</Show>
      <Show when={props.keyboardTipVisible}>
        <div
          class="absolute bottom-16 left-1/2 z-[45] w-[min(360px,92vw)] -translate-x-1/2 rounded-2xl border border-border/70 bg-card/95 p-3 shadow-xl backdrop-blur"
          data-keyboard-tip
          data-keyboard-tip-once="1"
          role="status"
        >
          <div class="text-[12px] font-700 uppercase tracking-wide text-primary">{t("chrome.keyboardDeck", props.locale)}</div>
          <p class="mt-1 text-[12px] leading-snug text-foreground/90">
            <span class="font-mono text-[12px]" data-key-glyphs>{t("chrome.keyboardKeys", props.locale)}</span>{" "}
            {t("chrome.keyboardDeckLoop", props.locale)}
          </p>
          <p class="mt-1 text-[12px] leading-snug text-muted-foreground" data-keyboard-tip-blurb>{t("chrome.keyboardTipBlurb", props.locale)}</p>
          <TipActions
            supportLabel={t("chrome.keyboardTipSupport", props.locale)}
            onSupport={props.onOpenDeckSupport}
            onDismiss={props.onDismissKeyboardTip}
            kind="keyboard"
            locale={props.locale}
          />
        </div>
      </Show>
      <Show when={props.controllerTipVisible}>
        <div
          class="absolute bottom-14 left-1/2 z-40 w-[min(360px,92vw)] -translate-x-1/2 rounded-2xl border border-primary/30 bg-card/95 p-3 shadow-xl backdrop-blur"
          data-controller-tip
          data-controller-tip-once="1"
          role="status"
        >
          <div class="text-[12px] font-700 uppercase tracking-wide text-primary">{t("chrome.controller", props.locale)}</div>
          <p class="mt-1 text-[12px] text-foreground/90">
            {t("chrome.controllerTipBody", props.locale)}{" "}
            <span class="font-mono text-[12px]" data-deck-glyphs>{t("chrome.deckGlyphs", props.locale)}</span>
            . {t("chrome.steamInputMap", props.locale)}
          </p>
          <p class="mt-1 text-[12px] leading-snug text-muted-foreground" data-controller-tip-blurb>{t("chrome.controllerTipBlurb", props.locale)}</p>
          <TipActions
            supportLabel={t("chrome.controllerTipSupport", props.locale)}
            onSupport={props.onOpenDeckSupport}
            onDismiss={props.onDismissControllerTip}
            kind="controller"
            locale={props.locale}
          />
        </div>
      </Show>
      <Show when={props.gamepadHintVisible}>
        <div
          class="pointer-events-none absolute bottom-3 left-1/2 z-30 -translate-x-1/2 rounded-full border border-border/70 bg-black/70 px-3 py-1 text-[12px] text-muted-foreground backdrop-blur"
          data-gamepad-hint
          role="status"
        >
          {props.deckMode && !props.gamepadConnected ? t("banner.deckHint", props.locale) : t("banner.controllerHint", props.locale)}
          <button type="button" class="pointer-events-auto ml-2 underline" data-gamepad-hint-support-faq onClick={props.onOpenDeckSupport}>
            {t("banner.gamepadSupport", props.locale)}
          </button>
          <Show when={props.controllerTip}>
            <button type="button" class="pointer-events-auto ml-2 underline" data-gamepad-hint-dismiss onClick={props.onDismissControllerTip}>
              {t("onboard.dismiss", props.locale)}
            </button>
          </Show>
        </div>
      </Show>
    </>
  );
}

function TipActions(props: {
  supportLabel: string;
  onSupport: () => void;
  onDismiss: () => void;
  kind: "keyboard" | "controller";
  locale: LocaleId;
}) {
  return (
    <>
      <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-keyboard-tip-support-faq={props.kind === "keyboard" ? "" : undefined} data-controller-tip-support-faq={props.kind === "controller" ? "" : undefined} onClick={props.onSupport}>
        {props.supportLabel}
      </button>
      <button type="button" class="cs-btn cs-btn--sm mt-2 w-full" data-keyboard-tip-dismiss={props.kind === "keyboard" ? "" : undefined} data-controller-tip-dismiss={props.kind === "controller" ? "" : undefined} onClick={props.onDismiss}>
        {t("onboard.dismiss", props.locale)}
      </button>
    </>
  );
}
