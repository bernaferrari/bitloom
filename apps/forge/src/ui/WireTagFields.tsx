import { useEffect, useRef, useState } from "react";
import { WIRE_TAGS, normalizeWireLabel, signalWires, type WireTag } from "../model/wireTags";
import { activeCircuit, editor, setWireTags } from "../state/editor";
import { useStore } from "../state/store";
import { useT } from "./useT";
import "./wireTags.css";

/**
 * The seven tag swatches (no colour + six). A radio group in panels; menu items in the board menu,
 * so arrow keys walk them with the rest of the menu.
 */
export function TagSwatches({ value, onPick, menu = false }: { value: WireTag | undefined; onPick: (tag: WireTag | null) => void; menu?: boolean }) {
  const t = useT();
  const options: (WireTag | null)[] = [null, ...WIRE_TAGS];
  const role = menu ? "menuitemradio" : "radio";
  return (
    <div className="cs-wire-swatches" role={menu ? "group" : "radiogroup"} aria-label={t("wire.color")}>
      {options.map((tag) => {
        const on = (value ?? null) === tag;
        const name = tag ? t(`wire.tag.${tag}`) : t("wire.noColor");
        return (
          <button
            key={tag ?? "none"}
            type="button"
            role={role}
            aria-checked={on}
            aria-label={name}
            title={name}
            tabIndex={menu ? -1 : on ? 0 : -1}
            className="cs-wire-swatch"
            data-tag={tag ?? "none"}
            onClick={() => onPick(tag)}
            onKeyDown={
              menu
                ? undefined
                : (e) => {
                    // A radio group: arrows move and choose, like any native radio set.
                    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                    if (!step) return;
                    e.preventDefault();
                    e.stopPropagation();
                    const i = (options.indexOf(tag) + step + options.length) % options.length;
                    onPick(options[i]!);
                    const buttons = e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("button");
                    buttons?.[i]?.focus();
                  }
            }
          />
        );
      })}
    </div>
  );
}

/**
 * Name and tag colour for one wire: used by the inspector and by the small card on the board.
 * When the wire's signal has other wires (a fan-out), one tick applies the change to all of them.
 */
export function WireTagFields({ wireId, autoFocus = false, onDone }: { wireId: string; autoFocus?: boolean; onDone?: () => void }) {
  const t = useT();
  useStore(editor, (s) => s.project);
  const circuit = activeCircuit();
  const wire = circuit.wires.find((w) => w.id === wireId);
  const siblings = wire ? signalWires(circuit, wireId).length : 0;
  const [whole, setWhole] = useState(true);
  const [draft, setDraft] = useState(wire?.label ?? "");
  const cancelled = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => setDraft(wire?.label ?? ""), [wire?.label]);
  useEffect(() => {
    if (!autoFocus) return;
    input.current?.focus();
    input.current?.select();
  }, [autoFocus]);
  if (!wire) return null;
  const spread = { wholeSignal: whole && siblings > 1 };
  const commitName = () => {
    const next = normalizeWireLabel(draft);
    if (!cancelled.current && next !== (wire.label ?? "")) setWireTags([wire.id], { label: next || null }, spread);
    cancelled.current = false;
  };
  return (
    <div className="cs-wire-tags">
      <label className="row cs-insp-field">
        <span>{t("wire.name")}</span>
        <input
          ref={input}
          className="field cs-wire-name"
          value={draft}
          maxLength={40}
          spellCheck={false}
          autoComplete="off"
          placeholder={t("wire.namePlaceholder")}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.nativeEvent.isComposing || e.keyCode === 229) return;
            if (e.key === "Enter") {
              commitName();
              cancelled.current = true;
              onDone?.();
              e.currentTarget.blur();
            }
            if (e.key === "Escape") {
              cancelled.current = true;
              setDraft(wire.label ?? "");
              onDone?.();
              e.currentTarget.blur();
            }
          }}
          onBlur={commitName}
        />
      </label>
      <div className="row cs-insp-field">
        <span>{t("wire.color")}</span>
        <TagSwatches value={wire.tag} onPick={(tag) => setWireTags([wire.id], { tag }, spread)} />
      </div>
      {siblings > 1 && (
        <label className="cs-wire-whole">
          <input type="checkbox" checked={whole} onChange={(e) => setWhole(e.target.checked)} />
          <span>{t("wire.wholeSignal", { n: siblings })}</span>
        </label>
      )}
    </div>
  );
}
