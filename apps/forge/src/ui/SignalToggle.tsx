import { tx, type Text } from "../i18n";
import { editor } from "../state/editor";
import { signalView, toggleSignalView } from "../state/signalView";
import { useStore } from "../state/store";
import { useT } from "./useT";

export const SIGNAL_TOGGLE_LABEL: Text = {
  en: "Signals",
  pt: "Sinais",
  fr: "Signaux",
  hi: "संकेत",
  "zh-TW": "訊號",
  "zh-CN": "信号",
};

export function SignalToggle() {
  const t = useT();
  const enabled = useStore(signalView, (s) => s.enabled);
  const locale = useStore(editor, (s) => s.locale);
  return (
    <button
      className={`icon-btn tip cs-signal-toggle${enabled ? " on" : ""}`}
      type="button"
      data-tip={t(enabled ? "signal.hide" : "signal.show")}
      aria-label={t(enabled ? "signal.hide" : "signal.show")}
      aria-pressed={enabled}
      onClick={toggleSignalView}
    >
      <span aria-hidden>01</span>
      <span>{tx(SIGNAL_TOGGLE_LABEL, locale)}</span>
    </button>
  );
}
