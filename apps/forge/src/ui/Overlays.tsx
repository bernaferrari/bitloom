import { useEffect, useMemo, useRef, useState } from "react";
import { LIBRARY } from "../model/library";
import { createStore, useStore } from "../state/store";
import { editor, makeChipFromSelection, requestFit, saveCircuitAsChip, setView, toast, undo, redo, selectAll } from "../state/editor";
import { placeAtCenter } from "../canvas/place";
import { tr, usePartText, useT } from "./useT";
import { useAvailable } from "./PartPreview";
import { sfx } from "./sound";

/* ---------- Toasts ---------- */

export function Toasts() {
  const toasts = useStore(editor, (s) => s.toasts);
  return (
    <div className="toasts">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.tone ?? ""}`}>
          {t.text}
        </div>
      ))}
    </div>
  );
}

/* ---------- Chip dialog ---------- */

const chipDialog = createStore<{ mode: "selection" | "save" | null }>({ mode: null });
export const openChipDialog = (mode: "selection" | "save") => chipDialog.set({ mode });

export function ChipDialog() {
  const t = useT();
  const mode = useStore(chipDialog, (s) => s.mode);
  const [name, setName] = useState("");
  useEffect(() => {
    if (mode) setName(mode === "save" ? editor.get().project.name : "");
  }, [mode]);
  if (!mode) return null;
  const close = () => chipDialog.set({ mode: null });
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
    <div className="scrim" onPointerDown={close}>
      <div className="dialog" onPointerDown={(e) => e.stopPropagation()}>
        <h3>{mode === "selection" ? t("inspector.makeChip") : t("inspector.saveAsChip")}</h3>
        <p className="hint" style={{ margin: 0 }}>
          {t("inspector.chipHint")}
        </p>
        <input
          className="field"
          autoFocus
          placeholder={t("chip.name")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") submit();
            if (e.key === "Escape") close();
          }}
        />
        <div className="actions">
          <button className="btn ghost" onClick={close}>
            {t("chip.cancel")}
          </button>
          <button className="btn primary" onClick={submit}>
            {t("chip.create")}
          </button>
        </div>
      </div>
    </div>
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
  const available = useAvailable();
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    setQ("");
    setIdx(0);
  }, [open]);

  const cmds = useMemo<Cmd[]>(() => {
    const base: Cmd[] = [
      { id: "v2d", label: t("view.2d"), group: "View", keys: "1", run: () => setView("2d") },
      { id: "viso", label: t("view.iso"), group: "View", keys: "2", run: () => setView("iso") },
      { id: "v3d", label: t("view.3d"), group: "View", keys: "3", run: () => setView("3d") },
      { id: "vpcb", label: t("view.pcb"), group: "View", keys: "4", run: () => setView("pcb") },
      { id: "fit", label: "Zoom to fit", group: "View", keys: "⇧1", run: requestFit },
      { id: "waves", label: t("bottom.waves"), group: "Panels", run: () => editor.set({ bottom: "waves" }) },
      { id: "table", label: t("bottom.table"), group: "Panels", run: () => editor.set({ bottom: "table" }) },
      { id: "verilog", label: t("bottom.verilog"), group: "Panels", run: () => editor.set({ bottom: "verilog" }) },
      { id: "undo", label: "Undo", group: "Edit", keys: "⌘Z", run: undo },
      { id: "redo", label: "Redo", group: "Edit", keys: "⇧⌘Z", run: redo },
      { id: "all", label: "Select all", group: "Edit", keys: "⌘A", run: selectAll },
      { id: "chip", label: t("inspector.makeChip"), group: "Edit", keys: "⌘G", run: () => openChipDialog("selection") },
      { id: "run", label: `${t("sim.run")} / ${t("sim.pause")}`, group: "Simulation", keys: "⇧Space", run: () => editor.set((s) => ({ running: !s.running })) },
      { id: "keys", label: t("shortcuts.title"), group: "Help", keys: "?", run: () => editor.set({ shortcuts: true }) },
      { id: "lang", label: "English / Português", group: "Settings", run: () => editor.set((s) => ({ locale: s.locale === "en" ? "pt" : "en" })) },
      { id: "home", label: t("top.home"), group: "App", run: () => editor.set({ screen: "home" }) },
    ];
    const parts: Cmd[] = available.map((a) => ({
      id: `add-${a.chip?.id ?? a.kind}`,
      label: a.chip ? a.chip.name : pt.name(a.kind, LIBRARY[a.kind]!.name),
      group: t("tool.add"),
      run: () => placeAtCenter(a.kind, a.chip?.id),
    }));
    return [...base, ...parts];
  }, [t, pt, available]);

  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return n ? cmds.filter((c) => `${c.label} ${c.group}`.toLowerCase().includes(n)) : cmds;
  }, [cmds, q]);

  useEffect(() => {
    listRef.current?.children[idx]?.scrollIntoView({ block: "nearest" });
  }, [idx]);

  if (!open) return null;
  const close = () => editor.set({ palette: false });
  const run = (c: Cmd) => {
    close();
    c.run();
  };
  return (
    <div className="scrim" onPointerDown={close}>
      <div className="palette" onPointerDown={(e) => e.stopPropagation()}>
        <input
          autoFocus
          placeholder={t("palette.placeholder")}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setIdx(0);
          }}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setIdx((i) => Math.min(filtered.length - 1, i + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setIdx((i) => Math.max(0, i - 1));
            } else if (e.key === "Enter") {
              const c = filtered[idx];
              if (c) run(c);
            } else if (e.key === "Escape") close();
          }}
        />
        <ul className="scroll" ref={listRef}>
          {filtered.map((c, i) => (
            <li key={c.id} className={i === idx ? "on" : ""} onMouseEnter={() => setIdx(i)} onClick={() => run(c)}>
              <span>{c.label}</span>
              <span className="grp">
                {c.keys ? <kbd>{c.keys}</kbd> : null} {c.group}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------- Shortcuts ---------- */

const SHORTCUTS: [string, string[]][] = [
  ["Workshop: pick hotbar slot", ["1", "…", "0"]],
  ["Workshop: next hotbar page", ["Q"]],
  ["Workshop: rotate held part", ["R"]],
  ["Workshop: drop held part", ["Esc"]],
  ["Workshop: all parts drawer", ["B"]],
  ["Workshop: switch view", ["⌥", "1–4"]],
  ["Select tool", ["V"]],
  ["Hand tool (or hold Space)", ["H"]],
  ["Wire tool", ["W"]],
  ["Add part at cursor", ["/"]],
  ["Add note", ["N"]],
  ["Command palette", ["⌘", "K"]],
  ["Rotate", ["R"]],
  ["Rotate back", ["⇧", "R"]],
  ["Duplicate", ["⌘", "D"]],
  ["Copy / Paste", ["⌘", "C / V"]],
  ["Delete", ["⌫"]],
  ["Select all", ["⌘", "A"]],
  ["Undo / Redo", ["⌘", "Z / ⇧Z"]],
  ["Make chip from selection", ["⌘", "G"]],
  ["Open chip", ["↵"]],
  ["Leave chip", ["Esc"]],
  ["Nudge", ["←↑↓→"]],
  ["Duplicate while dragging", ["⌥", "drag"]],
  ["Schematic / 2.5D / 3D / Board", ["1", "2", "3", "4"]],
  ["Zoom to fit", ["⇧", "1"]],
  ["Zoom in / out", ["⌘", "+ / −"]],
  ["Pan (Shift = sideways)", ["scroll"]],
  ["Zoom at the cursor", ["⌘", "scroll / pinch"]],
  ["Move a wire segment", ["drag wire"]],
  ["Re-attach a wire end", ["select", "drag end"]],
  ["Auto-route a wire again", ["double-click wire"]],
  ["Place a part", ["click part", "click canvas"]],
  ["Run / pause", ["⇧", "Space"]],
  ["Step one clock tick", ["."]],
  ["Timeline / Truth table / Verilog", ["T", "Y", "E"]],
  ["Shortcuts", ["?"]],
];

export function Shortcuts() {
  const t = useT();
  const open = useStore(editor, (s) => s.shortcuts);
  if (!open) return null;
  const close = () => editor.set({ shortcuts: false });
  return (
    <div className="scrim" onPointerDown={close}>
      <div className="dialog shortcuts scroll" onPointerDown={(e) => e.stopPropagation()}>
        <h3>{t("shortcuts.title")}</h3>
        <div className="grid">
          {SHORTCUTS.map(([label, keys]) => (
            <div key={label}>
              <span>{label}</span>
              <span>
                {keys.map((k) => (
                  <kbd key={k}>{k}</kbd>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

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
  return <canvas ref={ref} className="confetti" style={{ width: "100vw", height: "100vh" }} />;
}
