import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

function TipActions(props: {
  supportLabel: string;
  onSupport: () => void;
  onDismiss: () => void;
  kind: "keyboard" | "controller";
  locale: LocaleId;
}) {
  return (
    <div class="cs-guidance-tip__actions">
      <button
        type="button"
        class="cs-btn cs-btn--ghost cs-btn--sm"
        data-keyboard-tip-support-faq={props.kind === "keyboard" ? "" : undefined}
        data-controller-tip-support-faq={props.kind === "controller" ? "" : undefined}
        onClick={props.onSupport}
      >
        {props.supportLabel}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--soft cs-btn--sm"
        data-keyboard-tip-dismiss={props.kind === "keyboard" ? "" : undefined}
        data-controller-tip-dismiss={props.kind === "controller" ? "" : undefined}
        onClick={props.onDismiss}
      >
        {t("onboard.dismiss", props.locale)}
      </button>
    </div>
  );
}

export function WorkspaceKeyboardTip(props: {
  locale: LocaleId;
  onOpenDeckSupport: () => void;
  onDismiss: () => void;
}) {
  return (
    <div class="cs-guidance-tip" data-keyboard-tip data-keyboard-tip-once="1" role="status">
      <div class="cs-guidance-tip__eyebrow">{t("chrome.keyboardDeck", props.locale)}</div>
      <p class="cs-guidance-tip__copy">
        <span class="font-mono text-[12px]" data-key-glyphs>
          {t("chrome.keyboardKeys", props.locale)}
        </span>{" "}
        {t("chrome.keyboardDeckLoop", props.locale)}
      </p>
      <p class="cs-guidance-tip__blurb" data-keyboard-tip-blurb>
        {t("chrome.keyboardTipBlurb", props.locale)}
      </p>
      <TipActions
        supportLabel={t("chrome.keyboardTipSupport", props.locale)}
        onSupport={props.onOpenDeckSupport}
        onDismiss={props.onDismiss}
        kind="keyboard"
        locale={props.locale}
      />
    </div>
  );
}

export function WorkspaceControllerTip(props: {
  locale: LocaleId;
  onOpenDeckSupport: () => void;
  onDismiss: () => void;
}) {
  return (
    <div class="cs-guidance-tip" data-controller-tip data-controller-tip-once="1" role="status">
      <div class="cs-guidance-tip__eyebrow">{t("chrome.controller", props.locale)}</div>
      <p class="cs-guidance-tip__copy">
        {t("chrome.controllerTipBody", props.locale)}{" "}
        <span class="font-mono text-[12px]" data-deck-glyphs>
          {t("chrome.deckGlyphs", props.locale)}
        </span>
        . {t("chrome.steamInputMap", props.locale)}
      </p>
      <p class="cs-guidance-tip__blurb" data-controller-tip-blurb>
        {t("chrome.controllerTipBlurb", props.locale)}
      </p>
      <TipActions
        supportLabel={t("chrome.controllerTipSupport", props.locale)}
        onSupport={props.onOpenDeckSupport}
        onDismiss={props.onDismiss}
        kind="controller"
        locale={props.locale}
      />
    </div>
  );
}
