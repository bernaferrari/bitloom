import { editor } from "../state/editor";
import { signalView, setSignalDetail } from "../state/signalView";
import { useStore } from "../state/store";
import { useLayoutEffect, useId, useRef, useState } from "react";
import { signalDetailCopy, signalTriggerLabel } from "./signalDetailCopy";
import { I } from "./icons";
import "./signalDetail.css";

export function SignalToggle({ onOpen }: { onOpen?: () => void } = {}) {
  const enabled = useStore(signalView, (s) => s.enabled);
  const detail = useStore(signalView, (s) => s.detail);
  const locale = useStore(editor, (s) => s.locale);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const id = useId();
  const mode = enabled ? detail : "hidden";
  const text = (key: Parameters<typeof signalDetailCopy>[1]) => signalDetailCopy(locale, key);
  const label = signalTriggerLabel(locale, mode);
  const close = () => { setOpen(false); trigger.current?.focus(); };
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const rect = trigger.current?.getBoundingClientRect();
      if (!rect || !panel.current) return;
      const width = Math.min(300, window.innerWidth - 24);
      panel.current.style.setProperty("--signal-detail-left", `${Math.max(12, Math.min(rect.right - width, window.innerWidth - width - 12))}px`);
      panel.current.style.setProperty("--signal-detail-top", `${rect.bottom + 8}px`);
    };
    place();
    panel.current?.querySelector<HTMLInputElement>("input:checked")?.focus();
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", outside);
    window.addEventListener("resize", place);
    return () => { window.removeEventListener("pointerdown", outside); window.removeEventListener("resize", place); };
  }, [open]);
  return (
    <div ref={root} className="cs-signal-control" onKeyDown={(event) => {
      event.stopPropagation();
      if (event.key === "Escape" && open) { event.preventDefault(); close(); }
    }} onBlur={(event) => { if (event.relatedTarget && !root.current?.contains(event.relatedTarget as Node)) setOpen(false); }}>
    <button
      ref={trigger}
      className={`icon-btn tip cs-signal-toggle${mode !== "hidden" || open ? " on" : ""}`}
      type="button"
      data-tip={open ? undefined : label}
      aria-label={label}
      aria-expanded={open}
      aria-controls={`${id}-panel`}
      aria-haspopup="dialog"
      onClick={() => { if (!open) onOpen?.(); setOpen((previous) => !previous); }}
    >
      <span>{text("signals")}{mode !== "hidden" && <> <small className="cs-signal-mode">{text(mode)}</small></>}</span>
      <I.chevronDown size={12} aria-hidden />
    </button>
    {open && <section ref={panel} id={`${id}-panel`} className="cs-signal-detail-panel" role="dialog" aria-labelledby={`${id}-title`}>
      <div className="cs-signal-detail-heading"><strong id={`${id}-title`}>{text("title")}</strong><button type="button" className="icon-btn" aria-label={text("close")} onClick={close}><I.x size={16} /></button></div>
      <SignalDetailChoices />
    </section>}
    </div>
  );
}

/** The same signal choices can live inside a contextual tool disclosure without nesting dialogs. */
export function SignalDetailChoices() {
  const enabled = useStore(signalView, (s) => s.enabled);
  const detail = useStore(signalView, (s) => s.detail);
  const locale = useStore(editor, (s) => s.locale);
  const id = useId();
  const mode = enabled ? detail : "hidden";
  const text = (key: Parameters<typeof signalDetailCopy>[1]) => signalDetailCopy(locale, key);
  return <fieldset className="cs-signal-detail-choices" aria-label={text("title")}>
    <legend className="cs-learning-tool-label">{text("signals")}</legend>
    <div className="cs-signal-detail-options">
      {(["hidden", "contextual", "all"] as const).map((choice) => <label key={choice} className="cs-signal-detail-choice" title={text(choice === "contextual" ? "contextualHint" : choice === "all" ? "allHint" : "hiddenHint")}>
        <input type="radio" name={`${id}-detail`} value={choice} aria-label={text(choice)} aria-describedby={`${id}-${choice}-hint`} checked={mode === choice} onChange={() => setSignalDetail(choice)} />
        <span><strong>{text(choice)}</strong><small id={`${id}-${choice}-hint`}>{text(choice === "contextual" ? "contextualHint" : choice === "all" ? "allHint" : "hiddenHint")}</small></span>
      </label>)}
    </div>
    <p className="hint">{text("meaning")}</p>
  </fieldset>;
}
