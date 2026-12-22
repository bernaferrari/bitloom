import { useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { busOptions, changeBus } from "../game/duo";
import { duoProgram, duoLessons, sides, type Side } from "../game/duoPrograms";
import { duoTrace, sampleCore, signal, lineState, other, type Transfer } from "../game/duoTrace";
import { settings, configureRV } from "../game/rvHardware";
import { timings } from "../game/rvMemory";
import { createStore, useStore } from "../state/store";
import { rvLine, rvDecode, rvSourceLine } from "../game/rvProgram";
import { decodeWord, wordBytes } from "../render/word";
import type { Scene } from "../canvas/scene";
import { G, type Project } from "../model/types";
import { partBounds } from "../model/geometry";
import { fitViewport } from "../canvas/fitViewport";
import {
  editor,
  engine,
  timeline,
  clockCycles,
  commit,
  enterChip,
  requestFit,
} from "../state/editor";
import { I } from "./icons";
import "./duo.css";

const ink = "var(--text)",
  quiet = "var(--text-2)",
  paper = "var(--panel)",
  line = "var(--line-2)";
const tone = (s: Side) => (s === "A" ? "var(--accent-2)" : "var(--sig-high-text)");
const val = (v: number | null | undefined) =>
  v == null ? "?" : v > 99999 ? "0x" + v.toString(16).padStart(8, "0") : String(v);
function pause() {
  editor.set({ running: false, slowmo: false });
}
const selection = createStore<{ access?: Transfer; producer?: Transfer }>({});
function seek(cycle: number, access?: Transfer, producer?: Transfer) {
  selection.set({ access, producer });
  pause();
  if (clockCycles() === cycle) return;
  if (timeline.seekEdge(engine, Math.max(0, cycle * 2 - 1))) return;
  if (cycle < clockCycles()) engine.reset();
  engine.runEdges(cycle * 2 - 1 - engine.ticks);
}
function useCycle() {
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  return clockCycles();
}

// Keep the actual package dimensions and pin locations. These are live
// instruments on top of editable chips, including after manual clock steps.
export function DuoFace({ id, w, h }: { id: string; w: number; h: number }) {
  useCycle();
  const overview = useStore(editor, (s) => s.camera.zoom < 0.73);
  const ram = id === "ram",
    cache = id.startsWith("L1");
  const side = id.endsWith("B") ? "B" : "A";
  const c = sampleCore(engine, side);
  const owner = signal(engine, ["ram"], "arb", "BUSY")
    ? signal(engine, ["ram"], "arb", "OWNER")
      ? "B"
      : "A"
    : null;
  const color = ram ? (owner ? tone(owner) : ink) : tone(side);
  const font = "var(--mono)";
  const active = ram ? !!owner : c.request;
  const op = c.request ? c.mem : c.ex;
  const addr = signal(engine, ["ram"], "access", "ADDR", 8) ?? 0;
  const mem = engine.nodeByKey.get("ram/ram")?.state.mem;
  const eviction = cache && sampleCore(engine, other(side)).evict;
  const focus = Math.max(0, Math.min(248, addr - 3));
  const base = ram && owner ? focus : 0;
  const rows = ram ? 8 : 4;
  const top = ram ? 118 : 64;
  const stripe = ram ? 31 : 23;
  const status = c.stop
    ? "Stopped"
    : c.request
      ? c.ready
        ? c.store
          ? "Write"
          : "Read"
        : owner === side
          ? "RAM wait"
          : "Queued"
      : c.ex
        ? "Execute"
        : "Fetching";
  const ramStatus = !owner
    ? "Ready"
    : signal(engine, ["ram"], "arb", "DONE")
      ? "Response"
      : "In progress";
  if (overview) {
    const state = ram
      ? owner
        ? "Core " + owner
        : "Idle"
      : cache
        ? eviction
          ? "Drop line"
          : !c.request
            ? "Ready"
            : c.store
              ? "Write"
              : c.hit
                ? "Hit"
                : "Miss"
        : status;
    const word = val(mem?.[addr]);
    return (
      <g
        data-duo-face={id}
        data-overview=""
        fill={ink}
        fontFamily="var(--font)"
        textAnchor="middle"
        pointerEvents="none"
      >
        <rect
          width={w}
          height={h}
          rx={5}
          stroke={active || eviction ? color : line}
          strokeWidth={active ? 3 : 2}
          fill={paper}
        />
        <text x={w / 2} y={ram ? 66 : h / 2 - 10} fontSize={30} fontWeight={650} fill={color}>
          {ram ? "RAM" : (cache ? "L1 " : "Core ") + side}
        </text>
        <text x={w / 2} y={ram ? 110 : h / 2 + 32} fontSize={25}>
          {state}
        </text>
        {ram && (
          <>
            <path d={"M16 142H" + (w - 32)} stroke={line} strokeWidth={2} />
            <text x={w / 2} y={208} fontSize={24} fill={quiet}>
              Byte {addr * 4}
            </text>
            <text x={w / 2} y={262} fontSize={Math.min(38, 210 / word.length)} fontFamily={font}>
              {word}
            </text>
            <text x={w / 2} y={h - 48} fontSize={23} fill={color}>
              {ramStatus}
            </text>
          </>
        )}
      </g>
    );
  }
  const opName = op && !c.stop ? rvLine(op) : "";
  return (
    <g data-duo-face={id} fill={ink} fontFamily="var(--font)" pointerEvents="none">
      <rect
        width={w}
        height={h}
        rx={4}
        stroke={active ? color : line}
        strokeWidth={active ? 2 : 1.5}
        fill={paper}
      />
      <text x={14} y={27} fontWeight="650" fontSize={18} fill={color}>
        {ram ? "Shared RAM" : cache ? "L1 · " + side : "Core " + side}
      </text>
      {!ram && (
        <text x={w - 12} y={26} textAnchor="end" fill={quiet} fontSize={12}>
          {cache ? "4 lines" : "RV32I"}
        </text>
      )}
      <path d={"M12 40H" + (w - 12)} stroke={line} />
      {ram && (
        <>
          <text x={14} y={64} fill={quiet} fontSize={13}>
            Bus owner
          </text>
          <text x={14} y={89} fontSize={19} fontWeight={600} fill={color}>
            {owner ? "Core " + owner : "Idle"}
          </text>
        </>
      )}
      {ram || cache ? (
        <>
          <g fontSize={12} fill={quiet}>
            <text x={14} y={top - 6}>
              {ram ? "Byte" : "Line"}
            </text>
            {!ram && (
              <text x={w / 2 - 7} y={top - 6} textAnchor="middle">
                Byte
              </text>
            )}
            <text x={w - 14} y={top - 6} textAnchor="end">
              Word
            </text>
          </g>
          {Array.from({ length: rows }, (_, i) => {
            const tag = ram ? null : lineState(engine, side, i);
            const selected = ram ? active && i + base === addr : c.request && i === c.line;
            const value = ram ? val(mem?.[base + i]) : tag?.valid ? val(tag.value) : "—";
            const y = top + i * stripe;
            return (
              <g key={i} fontFamily={font} fontSize={14} fill={selected ? color : ink}>
                {selected && (
                  <rect
                    x={8}
                    y={y}
                    width={w - 16}
                    height={stripe - 1}
                    fill={color}
                    fillOpacity={0.11}
                  />
                )}
                <text x={14} y={y + stripe * 0.69}>
                  {ram ? (base + i) * 4 : i}
                </text>
                {!ram && (
                  <text x={w / 2 - 7} y={y + stripe * 0.69} textAnchor="middle" fill={quiet}>
                    {tag?.valid ? tag.address : "—"}
                  </text>
                )}
                <text
                  x={w - 14}
                  y={y + stripe * 0.69}
                  textAnchor="end"
                  fontSize={value.length > 6 ? (ram ? 13 : 9) : 14}
                >
                  {value}
                </text>
              </g>
            );
          })}
          {ram ? (
            <>
              <path d={"M12 " + (h - 72) + "H" + (w - 12)} stroke={line} />
              <text x={14} y={h - 46} fontSize={13} fill={quiet}>
                1 KiB · 32 bits
              </text>
              <text x={14} y={h - 21} fontSize={14} fontWeight={600}>
                {ramStatus}
              </text>
            </>
          ) : (
            <text x={14} y={h - 14} fontSize={13} fill={eviction ? ink : color} fontWeight={560}>
              {eviction
                ? "Invalidate"
                : c.request
                  ? c.store
                    ? "Write through"
                    : c.hit
                      ? "Read hit"
                      : "Read miss"
                  : "Ready"}
            </text>
          )}
        </>
      ) : (
        <>
          <text x={14} y={65} fill={quiet} fontSize={14}>
            {status}
          </text>
          <text
            x={14}
            y={91}
            fontFamily={font}
            fontWeight={600}
            fontSize={Math.min(17, 212 / (opName.length || 1))}
          >
            {opName || "—"}
          </text>
          <path d={"M12 109H" + (w - 12)} stroke={line} />
          <text x={14} y={134} fill={quiet} fontSize={13}>
            {c.request ? "Byte " + c.address : "Fetch PC"}
          </text>
          <text x={14} y={h - 21} fontSize={18} fontFamily={font} fill={color}>
            {c.request
              ? c.ready || c.store
                ? val(c.value)
                : "…"
              : c.stop
                ? "—"
                : 4 * (signal(engine, [side], "ifetch", "PC", 8) ?? 0)}
          </text>
        </>
      )}
    </g>
  );
}
// Label only live transfers on straight, unobstructed runs. A label
// follows the route when a package moves and leaves wire hits untouched.
export function DuoFlow({ scene, zoom }: { scene: Scene; zoom: number }) {
  useCycle();
  const labels = new Map<string, string>();
  for (const s of sides) {
    const c = sampleCore(engine, s);
    if (!c.request) continue;
    const command = (c.store ? "Store" : "Load") + " [" + c.address + "]";
    const cache = "L1" + s;
    labels.set(s + ".CMD", command);
    if (!c.hit)
      labels.set(
        cache + ".REQ",
        signal(engine, ["ram"], "arb", "OWNER") === (s === "A" ? 0 : 1) ? command : "Waiting",
      );
    if (c.ready && !c.store) labels.set(cache + ".Q", val(c.value));
    if (c.evict) labels.set("ram.SNOOP" + other(s), "Drop line " + c.line);
  }
  const font = Math.max(14, 10 / zoom);
  return (
    <g
      data-duo-flow=""
      fontFamily="var(--font)"
      fontWeight="550"
      fontSize={font}
      textAnchor="middle"
      pointerEvents="none"
      fill={quiet}
    >
      {scene.wires.map(({ wire, px }) => {
        const label = labels.get(wire.from.part + "." + wire.from.pin);
        const a = px[0],
          b = px.at(-1);
        if (
          !a ||
          !b ||
          !label ||
          wire.label ||
          a.y !== b.y ||
          px.some((p) => p.y !== a.y) ||
          Math.abs(a.x - b.x) < (label.length + 4) * font * 0.6
        )
          return null;
        return (
          <text
            key={wire.id}
            x={(a.x + b.x) / 2}
            y={a.y - font * 0.55}
            stroke="var(--canvas)"
            strokeWidth={4}
            paintOrder="stroke"
          >
            {a.x < b.x ? label + " →" : "← " + label}
          </text>
        );
      })}
    </g>
  );
}
function action(e: Transfer) {
  return e.store ? "Store" : e.hit ? "Hit" : "Load";
}
function eventName(e: Transfer) {
  return (
    "Core " +
    e.side +
    " · " +
    action(e) +
    " " +
    e.value +
    " at byte " +
    e.address +
    " · cycle " +
    e.cycle
  );
}
const targets = [
  ["A", "Core A"],
  ["L1A", "L1 A"],
  ["B", "Core B"],
  ["L1B", "L1 B"],
  ["ram", "RAM"],
] as const;
export function DuoNavigator({ project }: { project: Project }) {
  const camera = useStore(editor, (s) => s.camera);
  const [focus, setFocus] = useState<{ id: string; camera: typeof camera }>();
  function frame(button: HTMLButtonElement, id: string) {
    const nav = button.closest("nav");
    const board = nav?.closest(".canvas-wrap");
    const part = project.circuits[project.main]?.parts.find((q) => q.id === id);
    if (!board || !part || !nav) return;
    const box = board.getBoundingClientRect();
    const scope = board.querySelector("[data-scope]")?.getBoundingClientRect();
    const dock = board.closest(".stage")?.querySelector(".cs-editor-dock")?.getBoundingClientRect();
    const floor = scope?.height ? scope.top : (dock?.top ?? box.bottom);
    const { x, y, w, h } = partBounds(part, project);
    const next = fitViewport(
      { x0: x * G, y0: y * G, x1: (x + w) * G, y1: (y + h) * G },
      box.width,
      box.height,
      {
        left: 24,
        right: 24,
        top: nav.getBoundingClientRect().bottom - box.top + 14,
        bottom: box.bottom - floor + 14,
      },
      { maxZoom: 1.5 },
    );
    editor.set({ camera: next });
    setFocus({ id, camera: next });
  }
  return (
    <nav data-duo-nav="" aria-label="Focus hardware">
      <button
        type="button"
        onClick={() => {
          setFocus(undefined);
          requestFit();
        }}
      >
        Fit all
      </button>
      {targets.map(([id, name]) => (
        <button
          key={id}
          type="button"
          aria-label={"Focus " + name}
          aria-pressed={focus?.camera === camera && focus.id === id}
          onClick={(e) => frame(e.currentTarget, id)}
        >
          {name}
        </button>
      ))}
    </nav>
  );
}
export function DuoScope({ project: p }: { project: Project }) {
  const t = useCycle(),
    trace = duoTrace(p);
  const track = useRef<HTMLDivElement>(null);
  const total = trace.end + 1;
  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    function reveal() {
      if (!el) return;
      const cursor = el.querySelector<HTMLElement>("[aria-current=step]");
      if (!cursor) return;
      const offset = cursor.getBoundingClientRect().left - el.getBoundingClientRect().left;
      if (offset < 68 || offset > el.clientWidth - 34) el.scrollLeft += offset - el.clientWidth / 2;
    }
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(el);
    return () => observer.disconnect();
  }, [p, t]);
  const ranges: { side: string; start: number; length: number }[] = [];
  for (const f of trace.frames) {
    if (!f.owner) continue;
    const tail = ranges.at(-1);
    if (
      tail &&
      tail.side === f.owner &&
      tail.start + tail.length === f.cycle &&
      !trace.frames[f.cycle - 1]?.[f.owner].ack
    )
      tail.length++;
    else ranges.push({ side: f.owner, start: f.cycle, length: 1 });
  }
  const prev = trace.events.filter((v) => v.cycle < t).at(-1),
    next = trace.events.find((v) => v.cycle > t);
  return (
    <section data-scope="" data-duo-scope="" aria-label="Memory timeline">
      <header>
        <strong>Memory timeline</strong>
        <span>
          {t > trace.end ? "Trace ends at " + trace.end : "Cycle " + t + " / " + trace.end}
        </span>
        <button
          type="button"
          disabled={!prev}
          aria-label="Previous access"
          onClick={() => prev && seek(prev.cycle, prev)}
        >
          <I.arrowLeft size={14} />
        </button>
        <button
          type="button"
          disabled={!next}
          aria-label="Next access"
          onClick={() => next && seek(next.cycle, next)}
        >
          <I.arrowRight size={14} />
        </button>
      </header>
      <div ref={track} data-duo-track="" style={{ "--cycles": total } as CSSProperties}>
        {["Cycle", "Core A", "Core B", "RAM"].map((v, i) => (
          <b key={v} style={{ "--row": i + 1 } as CSSProperties}>
            {v}
          </b>
        ))}
        {trace.frames.map((f) => (
          <button
            type="button"
            key={f.cycle}
            tabIndex={f.cycle === Math.min(t, trace.end) ? 0 : -1}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                e.stopPropagation();
                const next = Math.min(
                  trace.end,
                  Math.max(0, f.cycle + (e.key === "ArrowRight" ? 1 : -1)),
                );
                seek(next);
                track.current
                  ?.querySelectorAll<HTMLButtonElement>("[data-duo-tick]")
                  [next]?.focus({ preventScroll: true });
              }
            }}
            data-duo-tick=""
            aria-current={f.cycle === t ? "step" : undefined}
            aria-label={"Cycle " + f.cycle}
            style={{ "--col": f.cycle + 2 } as CSSProperties}
            onClick={() => seek(f.cycle)}
          >
            {f.cycle % 2 === 0 || f.cycle === t ? f.cycle : ""}
          </button>
        ))}
        {trace.events.map((v) => (
          <button
            type="button"
            key={v.cycle + v.side}
            data-side={v.side}
            data-duo-span=""
            data-queued={v.queued > 0 || undefined}
            data-selected={(t >= v.start && t <= v.cycle) || undefined}
            aria-label={eventName(v)}
            title={eventName(v)}
            onClick={() => seek(v.cycle, v)}
            style={
              {
                "--queued": (v.queued * 100) / (v.cycle - v.start + 1) + "%",
                "--col": v.start + 2,
                "--length": v.cycle - v.start + 1,
                "--row": v.side === "A" ? 2 : 3,
              } as CSSProperties
            }
          >
            {v.cycle === v.start
              ? v.store
                ? "S"
                : v.hit
                  ? "H"
                  : "L"
              : action(v) + (v.cycle - v.start > 2 ? " " + val(v.value) : "")}
          </button>
        ))}
        {ranges.map((r) => (
          <button
            key={r.start}
            data-duo-span=""
            data-side={r.side}
            type="button"
            aria-label={"Core " + r.side + " owns RAM at cycle " + r.start}
            onClick={() => seek(r.start)}
            style={{ "--col": r.start + 2, "--length": r.length, "--row": 4 } as CSSProperties}
          >
            {r.side}
          </button>
        ))}
        {t < total && <i style={{ "--col": t + 2 } as CSSProperties} />}
      </div>
    </section>
  );
}

function TransferWord({ event: v }: { event: Transfer }) {
  const word = decodeWord(v.transferredWord, 0, 32, true);
  if (!word.known) return null;
  const base = v.address & ~3;
  const bytes = wordBytes(v.transferredWord, 32, true);
  const before = wordBytes(v.before, 32, true);
  return (
    <details data-duo-word="">
      <summary>
        {v.store ? "Stored" : "Read"} word · {word.hex}
      </summary>
      <table aria-label="Byte lanes">
        <thead>
          <tr>
            <th>Byte</th>
            {bytes.map((_, i) => (
              <th key={i}>{base + i}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[before, bytes].map((row, r) => (
            <tr key={r}>
              <th>{r ? (v.store ? "After" : "Read") : v.store ? "Before" : "RAM"}</th>
              {row.map((b, i) => (
                <td
                  key={i}
                  data-lane-active={
                    (i + base >= v.address && i + base < v.address + v.width) || undefined
                  }
                >
                  {b.toString(16).toUpperCase().padStart(2, "0")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <dl>
        {Object.entries({
          Unsigned: word.unsigned,
          Signed: word.signed,
          ASCII: word.ascii,
          Base64: word.base64,
          Binary: word.binary.match(/.{8}/g)?.join(" "),
        }).map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

const drafts = new WeakMap<Project, Record<Side, string>>();
export function DuoLab({ project: p, close }: { project: Project; close?: () => void }) {
  const t = useCycle();
  const trace = duoTrace(p);
  const { issue, events, source, lesson, complete, result } = trace;
  const { first, coherent } = busOptions(p);
  const timing = settings(p).timing;
  const hasConstant = (sheet: string, id: string) =>
    p.circuits[sheet]?.parts.some((q) => q.id === id && q.kind === "const");
  const canInvalidate = hasConstant("sharedBus", "coherent");
  const canPrioritize = hasConstant("busGrant", "first");
  const [tab, show] = useState("Trace"),
    [side, select] = useState<Side>("A");
  const [message, report] = useState("");
  const [draft, update] = useState({ p, pair: drafts.get(p) ?? source });
  const pair = draft.p === p ? draft.pair : (drafts.get(p) ?? source);
  const dirty = pair.A !== source.A || pair.B !== source.B;
  const selected = useStore(selection, (s) => s);
  const producer =
    selected.producer?.producer === t && events.includes(selected.producer)
      ? selected.producer
      : undefined;
  const current = producer
    ? undefined
    : selected.access &&
        selected.access.start <= t &&
        t <= selected.access.cycle &&
        events.includes(selected.access)
      ? selected.access
      : (events.find((v) => v.cycle === t) ?? events.find((v) => v.start <= t && v.cycle >= t));
  const area = useRef<HTMLTextAreaElement>(null);
  const jump = useRef<number | null>(null);
  function showCode(s: Side, pc: number) {
    jump.current = pc;
    select(s);
    show("Code");
  }
  useLayoutEffect(() => {
    const input = area.current;
    if (!input || jump.current == null) return;
    const pc = jump.current;
    jump.current = null;
    const line = rvSourceLine(pair[side], pc);
    if (!line) return;
    const lines = pair[side].split("\n");
    const start = lines.slice(0, line - 1).reduce((n, v) => n + v.length + 1, 0);
    input.focus();
    input.setSelectionRange(start, start + lines[line - 1]!.length);
    input.scrollTop = Math.max(
      0,
      (line - 1) * parseFloat(getComputedStyle(input).lineHeight) - input.clientHeight / 2,
    );
  }, [side, tab, pair]);
  const active = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const list = active.current;
    const el = list?.querySelector<HTMLElement>("[aria-current=step]");
    if (!list || !el) return;
    const y = el.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (y < 0 || y + el.clientHeight > list.clientHeight)
      list.scrollTop += y - list.clientHeight / 2;
  }, [current, tab]);
  function edit(next: Project, load = false) {
    pause();
    commit(() => next);
    const board = editor.get().project;
    if (board === p) return;
    if (dirty && !load) drafts.set(board, pair);
    if (load) {
      drafts.delete(p);
      update({ p: board, pair: duoTrace(board).source });
    }
    report("");
    seek(duoTrace(board).first);
    if (load) show("Trace");
  }
  function run() {
    try {
      edit(duoProgram(p, pair), true);
    } catch (e) {
      report(e instanceof Error ? e.message : "Check the program.");
    }
  }
  function open(...path: string[]) {
    pause();
    close?.();
    for (const id of path) enterChip(id);
    requestFit();
  }
  function preset(i: number) {
    const lesson = duoLessons[i];
    if (!lesson) return;
    try {
      edit(duoProgram(p, lesson), true);
    } catch (error) {
      report(error instanceof Error ? error.message : "Check the program ROMs.");
      show("Code");
    }
  }
  const currentSide = current?.side;
  return (
    <>
      <div data-duo-controls="">
        <button aria-label="Reset" type="button" onClick={() => seek(0)}>
          <I.reset size={16} />
        </button>
        <strong>Cycle {t}</strong>
        <button aria-label="Back one cycle" type="button" disabled={!t} onClick={() => seek(t - 1)}>
          <I.arrowLeft size={15} />
        </button>
        <button type="button" disabled={t >= trace.end} onClick={() => seek(t + 1)}>
          Step <I.step size={14} />
        </button>
      </div>
      <select
        className="field"
        aria-label="Experiment"
        disabled={dirty}
        value={lesson?.name ?? ""}
        onChange={(e) => preset(duoLessons.findIndex((l) => l.name === e.target.value))}
      >
        {!lesson && (
          <option value="" disabled>
            Custom programs
          </option>
        )}
        {duoLessons.map((l) => (
          <option key={l.name}>{l.name}</option>
        ))}
      </select>
      <div data-hw-mode="" role="group" aria-label="Concurrency view">
        {["Trace", "Code", "Hardware"].map((name) => (
          <button key={name} type="button" aria-pressed={tab === name} onClick={() => show(name)}>
            {name}
            {name === "Code" && dirty ? " •" : ""}
          </button>
        ))}
      </div>
      {tab === "Trace" ? (
        <>
          <section data-duo-story="">
            <h3>
              {issue?.title ??
                (complete ? "Run complete" : trace.fault ? "Stopped" : "Trace limit")}
              <small>{trace.end} cycles</small>
            </h3>
            {trace.fault ? (
              <p role="alert">{trace.fault}</p>
            ) : (
              <>
                {lesson && (
                  <div data-duo-result="">
                    <span>
                      {complete ? "Final" : "Latest"} RAM[{lesson.address}]
                    </span>
                    <b>{result ?? "?"}</b>
                    <span>Expected</span>
                    <b>{lesson.target}</b>
                  </div>
                )}
                <p>
                  {issue?.detail ?? lesson?.goal ?? "Follow the reads and writes from both cores."}
                </p>
                {!complete && <p>The trace stops at 1,024 cycles. Check for a polling loop.</p>}
                {issue && (
                  <div data-duo-links="">
                    {issue.cause && (
                      <button type="button" onClick={() => seek(issue.cause!.cycle, issue.cause)}>
                        Go to {issue.cause.store ? "write" : "read"} · {issue.cause.cycle}
                      </button>
                    )}
                    {issue.title === "Stale cache line" && !coherent && canInvalidate ? (
                      <button type="button" onClick={() => edit(changeBus(p, { coherent: true }))}>
                        Enable invalidation
                      </button>
                    ) : lesson === duoLessons[0] && !dirty ? (
                      <button type="button" onClick={() => preset(1)}>
                        Take turns <I.arrowRight size={12} />
                      </button>
                    ) : null}
                  </div>
                )}
              </>
            )}
          </section>
          <section data-duo-events="">
            <h3>
              Memory accesses <small>{events.length}</small>
            </h3>
            <div data-duo-scroll="" ref={active}>
              {events.map((v) => (
                <button
                  type="button"
                  key={v.cycle + v.side}
                  data-side={v.side}
                  title={eventName(v)}
                  aria-label={eventName(v)}
                  aria-current={current === v ? "step" : undefined}
                  onClick={() => seek(v.cycle, v)}
                >
                  <span>{v.cycle}</span>
                  <b>{v.side}</b>
                  <span>{action(v)}</span>
                  <span>[{v.address}]</span>
                  <code>{val(v.value)}</code>
                </button>
              ))}
              {!events.length && <p>No memory accesses in this run.</p>}
            </div>
          </section>
          {producer && (
            <section data-duo-story="">
              <h3>
                Core {producer.side} · PC {trace.frames[t]![producer.side].pc}
              </h3>
              <code>{rvLine(trace.frames[t]![producer.side].ex ?? 0)}</code>
              <p>
                Core {producer.side} computes x{rvDecode(producer.word)?.rt} ={" "}
                {val(signal(engine, [producer.side], "alu", "Y", 32))}. Its store uses this register
                at cycle {producer.cycle}.
              </p>
              {producer.source && (
                <button
                  data-duo-link=""
                  type="button"
                  onClick={() => seek(producer.source!.cycle, producer.source)}
                >
                  Source read · cycle {producer.source.cycle}
                  <I.arrowLeft size={14} />
                </button>
              )}
              <button data-duo-link="" type="button" onClick={() => seek(producer.cycle, producer)}>
                Return to store · cycle {producer.cycle}
                <I.arrowRight size={14} />
              </button>
            </section>
          )}
          {current && currentSide && (
            <section data-duo-story="">
              <h3>
                Core {currentSide} · PC {current.pc}{" "}
                <small>{current.cycle - current.start} wait cycles</small>
              </h3>
              <code>{rvLine(current.word)}</code>
              <p>
                {current.cycle > t
                  ? "The response arrives at cycle " + current.cycle + "."
                  : current.store
                    ? "RAM word " +
                      val(current.before) +
                      " → " +
                      val(current.after) +
                      ". " +
                      (current.invalidate
                        ? "Core " + other(currentSide) + " drops line " + current.line + "."
                        : "")
                    : current.hit
                      ? "L1 line " + current.line + " supplied the value."
                      : "RAM supplied line " + current.line + " after a cache miss."}
              </p>
              {current.queued > 0 && (
                <button
                  type="button"
                  data-duo-link=""
                  onClick={() => seek(current.start + current.queued, current)}
                >
                  {current.queued} cycles in queue · grant at {current.start + current.queued}
                  <I.arrowRight size={14} />
                </button>
              )}
              <TransferWord event={current} />
              {current.source && (
                <button
                  data-duo-link=""
                  type="button"
                  onClick={() => seek(current.source!.cycle, current.source)}
                >
                  Source read · cycle {current.source.cycle}
                  <I.arrowLeft size={14} />
                </button>
              )}
              {current.producer != null && (
                <button
                  data-duo-link=""
                  type="button"
                  onClick={() => seek(current.producer!, undefined, current)}
                >
                  Follow x{rvDecode(current.word)?.rt} · cycle {current.producer}
                  <I.arrowLeft size={14} />
                </button>
              )}
              {!dirty && (
                <button
                  data-duo-link=""
                  type="button"
                  onClick={() => showCode(currentSide, current.pc)}
                >
                  View Core {currentSide} code
                  <I.chevron size={14} />
                </button>
              )}
              <button
                data-duo-link=""
                type="button"
                onClick={() => open("L1" + currentSide, "line" + current.line)}
              >
                Inspect cache line {current.line}
                <I.chevron size={14} />
              </button>
            </section>
          )}
          <label data-duo-check="">
            <input
              type="checkbox"
              disabled={!canInvalidate}
              checked={coherent}
              onChange={() => edit(changeBus(p, { coherent: !coherent }))}
            />
            Invalidate peer copies
          </label>
          {lesson === duoLessons[2] && coherent && (
            <p>Turn invalidation off to keep the old value in A’s cache.</p>
          )}
        </>
      ) : tab === "Code" ? (
        <section data-duo-story="">
          <div data-stage-count="">
            {sides.map((s) => (
              <button type="button" key={s} aria-pressed={s === side} onClick={() => select(s)}>
                Core {s}
              </button>
            ))}
          </div>
          <textarea
            ref={area}
            className="field"
            rows={14}
            wrap="off"
            spellCheck={false}
            aria-label={"Core " + side + " assembly"}
            value={pair[side]}
            onKeyDown={(e) => {
              e.stopPropagation();
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                run();
              }
            }}
            onChange={(e) => {
              const next = { ...pair, [side]: e.target.value };
              drafts.set(p, next);
              update({ p, pair: next });
              report("");
            }}
          />
          {message && <p role="alert">{message}</p>}
          <button data-duo-run="" type="button" onClick={run}>
            Run both cores <I.play size={14} />
          </button>
          {dirty && (
            <button
              type="button"
              onClick={() => {
                drafts.delete(p);
                update({ p, pair: source });
                report("");
              }}
            >
              Discard draft
            </button>
          )}
          <p>
            Each core has its own RV32I program. Both start at PC 0 and share bytes 0–1023. End each
            program with ebreak.
          </p>
        </section>
      ) : (
        <>
          <section data-duo-story="">
            <h3>First grant</h3>
            <div data-stage-count="">
              {sides.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={!canPrioritize}
                  aria-pressed={s === first}
                  onClick={() => edit(changeBus(p, { first: s }))}
                >
                  Core {s}
                </button>
              ))}
            </div>
            <p>
              When both request RAM, the winner keeps the port through the response. The next tie
              favors the other core.
            </p>
            <label data-duo-check="">
              <input
                type="checkbox"
                disabled={!canInvalidate}
                checked={coherent}
                onChange={() => edit(changeBus(p, { coherent: !coherent }))}
              />
              Invalidate peer copies
            </label>
            <p>
              Each private cache holds four words. Stores update RAM and the writer’s cache.
              Invalidation removes matching copies from the other core.
            </p>
            <label htmlFor="duo-speed">Memory timing</label>
            <select
              className="field"
              id="duo-speed"
              disabled={
                !timing || !["fetch", "load", "store"].every((id) => hasConstant("rvTiming", id))
              }
              value={
                timings.find(
                  (v) =>
                    v.fetch === timing?.fetch && timing.store === v.store && timing.load === v.load,
                )?.name ?? ""
              }
              onChange={(e) =>
                edit(configureRV(p, { timing: timings.find((v) => v.name === e.target.value)! }))
              }
            >
              <option value="" disabled>
                Custom
              </option>
              {timings.map((v) => (
                <option key={v.name}>{v.name}</option>
              ))}
            </select>
            {sides.map((s) => (
              <p key={s}>
                Core {s} waited {trace.cores[s].wait} cycles, including {trace.cores[s].queued} for
                the other core.
              </p>
            ))}
          </section>
          <section data-duo-story="">
            <h3>Open a circuit</h3>
            {sides.map((s) => (
              <button type="button" data-duo-link="" key={s} onClick={() => open(s)}>
                Core {s} pipeline
                <I.chevron size={14} />
              </button>
            ))}
            <button type="button" data-duo-link="" onClick={() => open("ram", "arb")}>
              Bus arbiter
              <I.chevron size={14} />
            </button>
            <button type="button" data-duo-link="" onClick={() => open("ram")}>
              Shared RAM
              <I.chevron size={14} />
            </button>
          </section>
        </>
      )}
    </>
  );
}
