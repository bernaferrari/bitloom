import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { LIBRARY, chipGeom } from "../model/library";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { placeFromQuickAdd, viewport } from "../canvas/place";
import { PartPreview, useAvailable, type Available } from "./PartPreview";
import { usePartText, useT } from "./useT";
import { I } from "./icons";
import { partSearchCopy } from "./partSearchCopy";
import { searchPartCatalog } from "./partCatalog";
import { partCatalogCopy, partCatalogCount } from "./partCatalogCopy";
import "./partCatalog.css";

export function QuickAdd() {
  const t = useT();
  const pt = usePartText();
  const locale = useStore(editor, (s) => s.locale);
  const q = useStore(editor, (s) => s.quickAdd);
  const available = useAvailable();
  const [text, setText] = useState("");
  const [idx, setIdx] = useState(0);
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setText("");
    setIdx(0);
    if (q) {
      const previous = document.activeElement;
      if (previous instanceof HTMLElement && !rootRef.current?.contains(previous))
        returnFocus.current = previous;
      inputRef.current?.focus();
    }
    return () => {
      if (blurTimer.current !== null) clearTimeout(blurTimer.current);
    };
  }, [q]);

  const items = useMemo(() => {
    const needle = text.trim();
    const wantDir = q?.from ? (q.from.dir === "out" ? "in" : "out") : null;
    const ok = (a: Available) => {
      if (!wantDir) return true;
      if (a.chip) return chipGeom(a.chip).pins.some((p) => p.dir === wantDir);
      const d = LIBRARY[a.kind]!;
      return d.geom(d.defaults).pins.some((p) => p.dir === wantDir);
    };
    const results = searchPartCatalog(available.filter(ok), text, {
      ...pt,
      category: (cat) => t(`cat.${cat}`),
      chipDescription: partCatalogCopy(locale, "chip"),
    });
    return needle ? results : results.slice(0, 12);
  }, [available, text, q, pt, t, locale]);

  const active = Math.min(idx, Math.max(0, items.length - 1));
  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, text]);

  if (!q) return null;
  const restoreFocus = () => {
    if (returnFocus.current?.isConnected) returnFocus.current.focus({ preventScroll: true });
  };
  const close = () => {
    editor.set({ quickAdd: null });
    restoreFocus();
  };
  const choose = (a: Available) => {
    placeFromQuickAdd(q, a.kind, a.chip?.id);
    restoreFocus();
  };
  const width = Math.min(360, viewport.w - 16);
  const height = Math.min(440, viewport.h - 16);
  const left = Math.max(8, Math.min(q.sx, viewport.w - width - 8));
  const top = Math.max(8, Math.min(q.sy, viewport.h - height - 8));

  return (
    <div
      className="quick-add cs-part-quick"
      ref={rootRef}
      style={{ "--quick-left": `${left}px`, "--quick-top": `${top}px`, "--quick-height": `${height}px` } as CSSProperties}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape") {
          e.preventDefault();
          close();
        }
      }}
      onBlur={(e) => {
        if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return;
        if (blurTimer.current !== null) clearTimeout(blurTimer.current);
        blurTimer.current = setTimeout(() => {
          if (editor.get().quickAdd === q && !rootRef.current?.contains(document.activeElement))
            editor.set({ quickAdd: null });
        }, 120);
      }}
    >
      <div className="quick-add-search">
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={t("quick.placeholder")}
          aria-autocomplete="list"
          aria-expanded={true}
          aria-controls={`${id}-list`}
          aria-activedescendant={items.length ? `${id}-option-${active}` : undefined}
          aria-describedby={`${id}-help`}
          autoComplete="off"
          spellCheck={false}
          placeholder={t("quick.placeholder")}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setIdx(0);
          }}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.nativeEvent.isComposing) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setIdx(Math.min(Math.max(0, items.length - 1), active + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setIdx(Math.max(0, active - 1));
            } else if (e.key === "Enter") {
              e.preventDefault();
              const it = items[active];
              if (it) choose(it.a);
            } else if (e.key === "Escape") {
              e.preventDefault();
              close();
            }
          }}
        />
        {text && (
          <button
            className="quick-add-clear icon-btn"
            type="button"
            aria-label={partSearchCopy(locale, "clear")}
            onClick={() => {
              setText("");
              setIdx(0);
              inputRef.current?.focus();
            }}
          >
            <I.x size={13} />
          </button>
        )}
        <button
          className="quick-add-close icon-btn"
          type="button"
          aria-label={t("gm.close")}
          onClick={close}
        >
          <I.x size={15} />
        </button>
      </div>
      <ul
        id={`${id}-list`}
        role="listbox"
        aria-label={t("left.parts")}
        ref={listRef}
        className="scroll"
      >
        {items.map((it, i) => (
          <li
            key={it.a.chip?.id ?? it.a.kind}
            id={`${id}-option-${i}`}
            role="option"
            aria-selected={i === active}
            aria-label={it.name}
            className={i === active ? "on" : ""}
            onMouseEnter={() => setIdx(i)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => choose(it.a)}
          >
            <PartPreview kind={it.a.kind} chip={it.a.chip} />
            <div className="t">
              <b>{it.name}</b>
              <small>
                {it.description}
              </small>
            </div>
          </li>
        ))}
      </ul>
      {!items.length && (
        <div className="none" role="status">
          <b>{t("quick.none")}</b>
          <p>{partSearchCopy(locale, "searchHint")}</p>
        </div>
      )}
      <footer id={`${id}-help`} className="cs-part-quick-footer">
        <span>{text.trim() ? partCatalogCount(locale, items.length) : partCatalogCopy(locale, "suggestions")}</span>
        <span className="cs-part-quick-keys">{partCatalogCopy(locale, "keys")}</span>
      </footer>
    </div>
  );
}
