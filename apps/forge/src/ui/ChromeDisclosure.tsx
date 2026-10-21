import { useLayoutEffect, useId, useRef, useState, type ReactNode } from "react";
import { I } from "./icons";
import { useT } from "./useT";

/** Secondary editor controls share one keyboard and dismissal contract. */
export function ChromeDisclosure({ label, trigger, triggerLabel = label, triggerDescription, triggerClassName, children }: {
  label: string;
  trigger: ReactNode;
  triggerLabel?: string;
  triggerDescription?: string;
  triggerClassName: string;
  children: (close: () => void) => ReactNode;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const id = useId();
  const close = () => { setOpen(false); button.current?.focus(); };
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const rect = button.current?.getBoundingClientRect();
      if (!rect || !panel.current) return;
      const width = Math.min(280, window.innerWidth - 24);
      const height = Math.min(panel.current.scrollHeight, window.innerHeight - 24);
      const below = window.innerHeight - rect.bottom - 20;
      const top = below < height && rect.top > below ? Math.max(12, rect.top - height - 8) : rect.bottom + 8;
      panel.current.style.setProperty("--chrome-panel-left", `${Math.max(12, Math.min(rect.right - width, window.innerWidth - width - 12))}px`);
      panel.current.style.setProperty("--chrome-panel-top", `${top}px`);
    };
    place();
    panel.current?.querySelector<HTMLElement>("[data-disclosure-focus], [aria-pressed='true'], .cs-chrome-option")?.focus();
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", outside);
    window.addEventListener("resize", place);
    return () => { window.removeEventListener("pointerdown", outside); window.removeEventListener("resize", place); };
  }, [open]);
  return <div ref={root} className="cs-chrome-disclosure" onBlur={(event) => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false);
  }} onKeyDown={(event) => {
    if (!open) return;
    event.stopPropagation();
    if (event.key === "Escape" && open) { event.preventDefault(); close(); }
  }}>
    <button ref={button} type="button" className={`cs-chrome-trigger ${triggerClassName}`} aria-label={triggerLabel} aria-description={triggerDescription}
      aria-expanded={open} aria-controls={id} aria-haspopup="dialog" onClick={() => setOpen(!open)}>
      {trigger}<I.chevronDown size={13} aria-hidden />
    </button>
    {open && <section ref={panel} id={id} className="cs-chrome-panel" role="dialog" aria-label={label}>
      <div className="cs-chrome-heading"><strong>{label}</strong><button type="button" className="icon-btn" aria-label={t("gm.close")} onClick={close}><I.x size={16} /></button></div>
      {children(close)}
    </section>}
  </div>;
}
