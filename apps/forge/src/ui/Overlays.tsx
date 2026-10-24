import { Glyph } from "./screenKit";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { LIBRARY } from "../model/library";
import { createStore, useStore } from "../state/store";
import { makeChipNow } from "../state/chipLoop";
import { editor, makeChipFromSelection, requestFit, saveCircuitAsChip, setView, stepClock, toast, undo, redo, selectAll } from "../state/editor";
import { LOCALES } from "../i18n";
import { I } from "./icons";
import { editorChromeCopy } from "./editorChromeCopy";
import { navigatorText } from "./circuitNavigatorCopy";
import { FREE_BUILD_SHORTCUTS, GAME_SHORTCUTS, shortcutText, type ShortcutKey } from "./shortcutsCopy";
import "./overlays.css";
import { placeAtCenter } from "../canvas/place";
import { tr, usePartText, useT } from "./useT";
import { useAvailable } from "./PartPreview";
import { sfx } from "./sound";
import { useModalDialog } from "./useModalDialog";

/* ---------- Toasts ---------- */

export function Toasts() {
  const toasts = useStore(editor, (s) => s.toasts);
  return (
    <div className="toasts">
      {toasts.map((t) => (
        <div key={t.id} className={`toast cs-toast ${t.tone ?? ""}`} role="status">
          {t.tone === "ok" ? <I.check size={16} aria-hidden /> : t.tone === "warn" ? <span className="cs-toast-mark" aria-hidden>!</span> : null}
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- Chip dialog ---------- */

const chipDialog = createStore<{ mode: "selection" | "save" | null }>({ mode: null });
/** "Make chip" is one gesture everywhere (⌘G, the menu, the palette): no name prompt, the inspector takes the name. */
export const openChipDialog = (mode: "selection" | "save") => {
  if (mode === "selection") makeChipNow();
  else chipDialog.set({ mode });
};

export function ChipDialog() {
  const t = useT();
  const mode = useStore(chipDialog, (s) => s.mode);
  const [name, setName] = useState("");
  const id = useId();
  const composing = useRef(false);
  const close = () => chipDialog.set({ mode: null });
  const modal = useModalDialog(!!mode, close);
  useEffect(() => {
    composing.current = false;
    if (mode) setName(mode === "save" ? editor.get().project.name : "");
  }, [mode]);
  if (!mode) return null;
  const submit = () => {
    const n = name.trim() || "Chip";
    if (mode === "selection") {
      if (makeChipFromSelection(n)) {
        toast(tr("toast.chipMade", { name: n }), "ok");
        sfx("unlock");
      }
    } else {
      if (saveCircuitAsChip(n)) {
        toast(tr("toast.saved", { name: n }), "ok");
        sfx("unlock");
      } else toast(tr("toast.noBoundary"), "warn");
    }
    close();
  };
  return (
    <dialog ref={modal} className="scrim cs-native-modal" aria-modal="true" tabIndex={-1} aria-labelledby={`${id}-title`} aria-describedby={`${id}-hint`} onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <form className="dialog" onPointerDown={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (!composing.current) submit(); }}>
        <div className="cs-modal-header">
          <Glyph kind="chip" lit />
          <h3 id={`${id}-title`}>{mode === "selection" ? t("inspector.makeChip") : t("inspector.saveAsChip")}</h3>
        </div>
        <p id={`${id}-hint`} className="hint forge-layout-margin-0">
          {t("inspector.chipHint")}
        </p>
        <label className="cs-modal-label" htmlFor={`${id}-name`}>{t("chip.name")}</label>
        <input
          id={`${id}-name`}
          className="field"
          data-modal-autofocus
          autoComplete="off"
          spellCheck={false}
          placeholder={t("chip.name")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onCompositionStart={() => { composing.current = true; }}
          onCompositionEnd={() => { composing.current = false; }}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter" && (composing.current || e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault();
          }}
        />
        <div className="actions">
          <button className="btn ghost" type="button" onClick={close}>
            {t("chip.cancel")}
          </button>
          <button className="btn primary" type="submit">
            {t("chip.create")}
          </button>
        </div>
      </form>
    </dialog>
  );
}

/* ---------- Command palette ---------- */

interface Cmd {
  id: string;
  label: string;
  group: string;
  keys?: string;
  run: () => void;
}

export function Palette() {
  const t = useT();
  const pt = usePartText();
  const open = useStore(editor, (s) => s.palette);
  const locale = useStore(editor, (s) => s.locale);
  const available = useAvailable();
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const composing = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const close = () => editor.set({ palette: false });
  const modal = useModalDialog(open, close);
  useEffect(() => {
    composing.current = false;
    setQ("");
    setIdx(0);
  }, [open]);

  const cmds = useMemo<Cmd[]>(() => {
    const say = (key: Parameters<typeof shortcutText>[1]) => shortcutText(locale, key);
    const chrome = (key: Parameters<typeof editorChromeCopy>[1]) => editorChromeCopy(locale, key);
    const base: Cmd[] = [
      { id: "v2d", label: t("view.2d"), group: say("view"), keys: "⌥1", run: () => setView("2d") },
      { id: "viso", label: t("view.iso"), group: say("view"), keys: "⌥2", run: () => setView("iso") },
      { id: "v3d", label: t("view.3d"), group: say("view"), keys: "⌥3", run: () => setView("3d") },
      { id: "vpcb", label: t("view.pcb"), group: say("view"), keys: "⌥4", run: () => setView("pcb") },
      { id: "fit", label: say("fit"), group: say("view"), keys: "⇧1", run: requestFit },
      { id: "waves", label: t("bottom.waves"), group: chrome("analyze"), keys: "T", run: () => editor.set({ bottom: "waves" }) },
      { id: "table", label: t("bottom.table"), group: chrome("analyze"), keys: "Y", run: () => editor.set({ bottom: "table" }) },
      { id: "verilog", label: t("bottom.verilog"), group: chrome("analyze"), keys: "E", run: () => editor.set({ bottom: "verilog" }) },
      { id: "slow", label: chrome("slow"), group: chrome("analyze"), keys: "M", run: () => editor.set((s) => ({ slowmo: !s.slowmo, ...(!s.slowmo ? { running: false } : {}) })) },
      { id: "undo", label: navigatorText(locale, "undo"), group: say("build"), keys: "⌘Z", run: undo },
      { id: "redo", label: navigatorText(locale, "redo"), group: say("build"), keys: "⇧⌘Z", run: redo },
      { id: "all", label: say("selectAll"), group: say("build"), keys: "⌘A", run: selectAll },
      { id: "chip", label: t("inspector.makeChip"), group: say("build"), keys: "⌘G", run: () => { makeChipNow(); } },
      { id: "run", label: say("runPause"), group: say("run"), keys: "⇧Space", run: () => editor.set((s) => ({ running: !s.running })) },
      { id: "step", label: say("step"), group: say("run"), keys: ".", run: stepClock },
      { id: "keys", label: t("shortcuts.title"), group: say("help"), keys: "?", run: () => editor.set({ shortcuts: true }) },
      ...LOCALES.filter((l) => l.id !== locale).map((l) => ({ id: `lang-${l.id}`, label: l.name, group: chrome("language"), run: () => {
        try { localStorage.setItem("forge:locale", l.id); } catch { /* ignore */ }
        editor.set({ locale: l.id });
      } })),
      { id: "home", label: t("top.home"), group: "Forge", run: () => editor.set({ screen: "home" }) },
    ];
    const parts: Cmd[] = available.map((a) => ({
      id: `add-${a.chip?.id ?? a.kind}`,
      label: a.chip ? a.chip.name : pt.name(a.kind, LIBRARY[a.kind]!.name),
      group: t("tool.add"),
      run: () => placeAtCenter(a.kind, a.chip?.id),
    }));
    return [...base, ...parts];
  }, [t, pt, available, locale]);

  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return n ? cmds.filter((c) => `${c.label} ${c.group}`.toLowerCase().includes(n)) : cmds;
  }, [cmds, q]);

  useEffect(() => {
    listRef.current?.children[idx]?.scrollIntoView({ block: "nearest" });
  }, [idx, q]);

  useEffect(() => setIdx((i) => Math.min(i, Math.max(0, filtered.length - 1))), [filtered.length]);

  if (!open) return null;
  const run = (c: Cmd) => {
    close();
    c.run();
  };
  return (
    <dialog ref={modal} className="scrim cs-native-modal" aria-modal="true" tabIndex={-1} aria-labelledby={`${id}-title`} onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div className="palette" onPointerDown={(e) => e.stopPropagation()}>
        <div className="cs-modal-header">
          <label id={`${id}-title`} htmlFor={`${id}-search`}>{t("gm.commands")}</label>
          <button className="icon-btn" type="button" aria-label={t("gm.close")} onClick={close}><I.x size={18} /></button>
        </div>
        <input
          ref={inputRef}
          id={`${id}-search`}
          data-modal-autofocus
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={true}
          aria-controls={`${id}-results`}
          aria-activedescendant={filtered[idx] ? `${id}-option-${idx}` : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder={t("palette.placeholder")}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setIdx(0);
          }}
          onCompositionStart={() => { composing.current = true; }}
          onCompositionEnd={() => { composing.current = false; }}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (composing.current || e.nativeEvent.isComposing || e.keyCode === 229) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setIdx((i) => Math.max(0, Math.min(filtered.length - 1, i + 1)));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setIdx((i) => Math.max(0, i - 1));
            } else if (e.key === "Enter") {
              e.preventDefault();
              const c = filtered[idx];
              if (c) run(c);
            }
          }}
        />
        <ul id={`${id}-results`} className="scroll" ref={listRef} role="listbox" aria-label={t("gm.commands")}>
          {filtered.map((c, i) => (
            <li key={c.id} id={`${id}-option-${i}`} role="option" aria-selected={i === idx} className={i === idx ? "on" : ""} onMouseEnter={() => setIdx(i)} onPointerDown={(e) => e.preventDefault()} onClick={() => run(c)}>
              <span>{c.label}</span>
              <span className="grp">
                {c.keys ? <kbd>{c.keys}</kbd> : null} {c.group}
              </span>
            </li>
          ))}
        </ul>
        {!filtered.length && <div className="cs-palette-empty" role="status">
          <p>{t("palette.none")}</p>
          <button className="btn ghost" type="button" onClick={() => { setQ(""); setIdx(0); inputRef.current?.focus(); }}>{t("palette.clear")}</button>
        </div>}
      </div>
    </dialog>
  );
}

/* ---------- Shortcuts ---------- */

export function Shortcuts() {
  const t = useT();
  const open = useStore(editor, (s) => s.shortcuts);
  const locale = useStore(editor, (s) => s.locale);
  const game = useStore(editor, (s) => !!s.project.workshop || !!s.project.levelId);
  const id = useId();
  const close = () => editor.set({ shortcuts: false });
  const modal = useModalDialog(open, close);
  if (!open) return null;
  const groups = game ? [GAME_SHORTCUTS, ...FREE_BUILD_SHORTCUTS.map((group) => group.title === "build" ? { ...group, rows: group.rows.slice(1) } : group)] : FREE_BUILD_SHORTCUTS;
  const keyLabel = (key: string) => (key in WORD_KEYS ? shortcutText(locale, key as ShortcutKey) : key);
  return (
    <dialog ref={modal} className="scrim cs-native-modal" aria-modal="true" tabIndex={-1} aria-labelledby={`${id}-title`} onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div className="dialog shortcuts cs-shortcuts scroll" onPointerDown={(e) => e.stopPropagation()}>
        <div className="cs-modal-header">
          <h3 id={`${id}-title`}>{t("shortcuts.title")}</h3>
          <button className="icon-btn" type="button" aria-label={t("gm.close")} data-modal-autofocus onClick={close}><I.x size={18} /></button>
        </div>
        <div className="cs-shortcut-groups">
          {groups.map((group) => (
            <section key={group.title} className="cs-shortcut-group" aria-label={shortcutText(locale, group.title)}>
              <h4>{shortcutText(locale, group.title)}</h4>
              <dl>
                {group.rows.map(([label, keys]) => (
                  <div key={label}>
                    <dt>{shortcutText(locale, label)}</dt>
                    <dd>{keys.map((k) => <kbd key={k}>{keyLabel(k)}</kbd>)}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </div>
    </dialog>
  );
}

const WORD_KEYS = { drag: 1, dragPin: 1, dragWire: 1, dragEnd: 1, doubleClick: 1, scroll: 1, pinch: 1 } as const;

/* ---------- Confetti ---------- */

const confettiStore = createStore<{ n: number }>({ n: 0 });
export const celebrate = () => confettiStore.set((s) => ({ n: s.n + 1 }));

export function Confetti() {
  const n = useStore(confettiStore, (s) => s.n);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!n || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    c.width = innerWidth * devicePixelRatio;
    c.height = innerHeight * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);
    const colors = ["#34f5a0", "#7c8cff", "#ffb547", "#ff5a5f", "#5ac8fa", "#f472b6"];
    const bits = Array.from({ length: 160 }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 200,
      y: innerHeight * 0.45,
      vx: (Math.random() - 0.5) * 16,
      vy: -Math.random() * 16 - 6,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.4,
      s: 4 + Math.random() * 6,
      c: colors[Math.floor(Math.random() * colors.length)]!,
      text: Math.random() < 0.25 ? (Math.random() < 0.5 ? "1" : "0") : "",
    }));
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const b of bits) {
        b.vy += 0.45;
        b.vx *= 0.99;
        b.x += b.vx;
        b.y += b.vy;
        b.r += b.vr;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.r);
        ctx.fillStyle = b.c;
        if (b.text) {
          ctx.font = `700 ${b.s * 2.4}px JetBrains Mono, monospace`;
          ctx.fillText(b.text, 0, 0);
        } else ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
        ctx.restore();
      }
      if (now - start < 2600) raf = requestAnimationFrame(loop);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [n]);
  return <canvas ref={ref} className="confetti forge-layout-width-100vw forge-layout-height-100vh"  />;
}
