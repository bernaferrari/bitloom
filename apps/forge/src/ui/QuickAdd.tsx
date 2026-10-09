import { useEffect, useMemo, useRef, useState } from "react";
import { LIBRARY } from "../model/library";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { placeFromQuickAdd, viewport } from "../canvas/place";
import { PartPreview, useAvailable, type Available } from "./PartPreview";
import { usePartText, useT } from "./useT";

const POPULAR = ["switch", "led", "and", "or", "not", "xor", "nand", "clock", "probe", "dff", "mux", "add"];

export function QuickAdd() {
  const t = useT();
  const pt = usePartText();
  const q = useStore(editor, (s) => s.quickAdd);
  const available = useAvailable();
  const [text, setText] = useState("");
  const [idx, setIdx] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    setText("");
    setIdx(0);
  }, [q]);

  const items = useMemo(() => {
    const needle = text.trim().toLowerCase();
    const wantDir = q?.from ? (q.from.dir === "out" ? "in" : "out") : null;
    const ok = (a: Available) => {
      if (!wantDir) return true;
      if (a.chip) return true;
      const d = LIBRARY[a.kind]!;
      return d.geom(d.defaults).pins.some((p) => p.dir === wantDir);
    };
    const scored = available.filter(ok).map((a) => {
      const name = a.chip ? a.chip.name : pt.name(a.kind, LIBRARY[a.kind]!.name);
      const hay = a.chip ? name.toLowerCase() : `${name} ${LIBRARY[a.kind]!.name} ${LIBRARY[a.kind]!.keywords}`.toLowerCase();
      let score = 0;
      if (!needle) score = a.chip ? 50 : 100 - (POPULAR.indexOf(a.kind) + 1 || 40);
      else if (name.toLowerCase().startsWith(needle)) score = 300;
      else if (a.kind === needle) score = 280;
      else if (hay.includes(needle)) score = 100;
      else score = -1;
      return { a, name, score };
    });
    return scored.filter((x) => x.score >= 0).sort((x, y) => y.score - x.score).slice(0, 12);
  }, [available, text, q, pt]);

  useEffect(() => {
    listRef.current?.children[idx]?.scrollIntoView({ block: "nearest" });
  }, [idx]);

  if (!q) return null;
  const choose = (a: Available) => placeFromQuickAdd(q, a.kind, a.chip?.id);
  const left = Math.max(8, Math.min(q.sx, viewport.w - 310));
  const top = Math.max(8, Math.min(q.sy, viewport.h - 380));

  return (
    <div className="quick-add" style={{ left, top }} onPointerDown={(e) => e.stopPropagation()}>
      <input
        autoFocus
        placeholder={t("quick.placeholder")}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setIdx(0);
        }}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setIdx((i) => Math.min(items.length - 1, i + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setIdx((i) => Math.max(0, i - 1));
          } else if (e.key === "Enter") {
            const it = items[idx];
            if (it) choose(it.a);
          } else if (e.key === "Escape") editor.set({ quickAdd: null });
        }}
        onBlur={() => setTimeout(() => editor.get().quickAdd === q && editor.set({ quickAdd: null }), 120)}
      />
      {items.length ? (
        <ul ref={listRef} className="scroll">
          {items.map((it, i) => (
            <li key={it.a.chip?.id ?? it.a.kind} className={i === idx ? "on" : ""} onMouseEnter={() => setIdx(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(it.a)}>
              <PartPreview kind={it.a.kind} chip={it.a.chip} />
              <div className="t">
                <b>{it.name}</b>
                <small>{it.a.chip ? "Your chip" : pt.blurb(it.a.kind, LIBRARY[it.a.kind]!.blurb)}</small>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="none">{t("quick.none")}</div>
      )}
    </div>
  );
}
