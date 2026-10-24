import { useEffect, useId, useRef, useState } from "react";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { THEME_CHOICES, setThemeChoice, themeStore, type ThemeChoice } from "../state/theme";
import { I } from "./icons";
import { choiceHint, choiceLabel, themeText } from "./themeCopy";
import "./themePicker.css";

const ICON: Record<ThemeChoice, keyof typeof I> = { light: "sun", dark: "moon", system: "monitor" };

/**
 * Precision, Night bench or the system's choice, as three small radio buttons. `row` is the menu
 * form (an icon and "Theme" on the left, three icon buttons on the right, like the Language row).
 */
export function ThemeChoices({ compact = false, row = false }: { compact?: boolean; row?: boolean }) {
  const locale = useStore(editor, (s) => s.locale);
  const choice = useStore(themeStore, (s) => s.choice);
  const name = useId();
  const Current = I[ICON[choice]];
  return (
    <fieldset className="cs-theme-choices" data-compact={compact || undefined} data-row={row || undefined}>
      <legend className="cs-theme-legend">
        {row && <Current size={16} aria-hidden />}
        <span>{themeText(locale, "theme")}</span>
      </legend>
      <div className="cs-theme-options">
        {THEME_CHOICES.map((c) => {
          const Icon = I[ICON[c]];
          const label = c === "system" ? themeText(locale, "systemShort") : choiceLabel(locale, c);
          return (
            <label key={c} className="cs-theme-option" title={`${choiceLabel(locale, c)}: ${choiceHint(locale, c)}`}>
              <input type="radio" name={name} value={c} checked={choice === c} aria-label={choiceLabel(locale, c)} onChange={() => setThemeChoice(c)} />
              <Icon size={14} aria-hidden />
              {!row && <span>{label}</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** The compact control for app headers: one icon button that opens the three choices. */
export function ThemeMenu() {
  const locale = useStore(editor, (s) => s.locale);
  const choice = useStore(themeStore, (s) => s.choice);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    root.current?.querySelector<HTMLButtonElement>("[aria-checked='true']")?.focus();
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", outside);
    return () => window.removeEventListener("pointerdown", outside);
  }, [open]);
  const Icon = I[ICON[choice]];
  const label = `${themeText(locale, "theme")}: ${choiceLabel(locale, choice)}`;
  const pick = (c: ThemeChoice) => {
    setThemeChoice(c);
    setOpen(false);
    trigger.current?.focus();
  };
  return (
    <div
      ref={root}
      className="cs-theme-menu"
      onKeyDown={(event) => {
        if (!open) return;
        event.stopPropagation();
        const items = [...(root.current?.querySelectorAll<HTMLButtonElement>("[role='menuitemradio']") ?? [])];
        const at = items.indexOf(document.activeElement as HTMLButtonElement);
        if (event.key === "Escape") {
          event.preventDefault();
          setOpen(false);
          trigger.current?.focus();
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          const next = items[(at + (event.key === "ArrowDown" ? 1 : items.length - 1)) % items.length];
          next?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="cs-theme-trigger"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
      >
        <Icon size={16} aria-hidden />
      </button>
      {open && (
        <div id={id} className="cs-theme-popover" role="menu" aria-label={themeText(locale, "theme")}>
          {THEME_CHOICES.map((c) => {
            const ItemIcon = I[ICON[c]];
            return (
              <button key={c} type="button" role="menuitemradio" aria-checked={choice === c} className="cs-theme-item" onClick={() => pick(c)}>
                <ItemIcon size={15} aria-hidden />
                <span className="cs-theme-item-text">
                  <span>{choiceLabel(locale, c)}</span>
                  <small>{choiceHint(locale, c)}</small>
                </span>
                {choice === c && <I.check size={14} aria-hidden className="cs-theme-item-check" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
