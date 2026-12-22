import { isRV, rvSource, rvLine, programRV } from "../game/rvProgram";
import { isStarCatch, type Direction } from "../game/starCatch";
import {
  currentTurn,
  lastDecision,
  recentTurns,
  nextTurn,
  startGame,
  finished,
  canRewind,
  rewind,
} from "../game/starSession";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { selectLayer } from "../canvas/reveal";
import {
  assembleShader,
  assembleUpload,
  cpuLine,
  readRom,
  shaderLine,
  sprite,
  writeRom,
} from "../game/pixelProgram";
import { computerExamples } from "../game/pixelComputer";
import { lanes, lanePath, laneNumber } from "../model/vectorLanes";
import { frames, renderFrame, replayTo, type PixelTrace } from "../game/pixelTrace";
import type { Project } from "../model/types";
import { RGB } from "../render/PartBody";
import { commit, editor, engine, enterChip, openCircuit, requestFit } from "../state/editor";
import { createStore, useStore } from "../state/store";
import { I } from "./icons";
import "./pixelComputer.css";

type View = {
  replay?: number;
  pixel: number;
  tab: "Game" | "Pixel" | "Bus" | "Code";
  cpu: boolean;
};
const views = new WeakMap<Project, ReturnType<typeof newView>>();
const newView = (pixel: number) => createStore<View>({ pixel, tab: "Pixel", cpu: false });
function viewOf(p: Project) {
  let view = views.get(p);
  if (!view) {
    view = newView(frames.get(p)?.differences[0] ?? 135);
    if (isStarCatch(p)) view.set({ tab: "Game" });
    views.set(p, view);
  }
  return view;
}
const cycle = (tick: number) => Math.ceil(tick / 2);
const pause = () => editor.set({ running: false, slowmo: false });
export function pickPixel(p: Project, i: number) {
  if (i < 0 || i >= 256) return;
  pause();
  editor.set({ selection: [] });
  viewOf(p).set({ pixel: i, tab: "Pixel" });
}

function show(tick: number, path: string[] = [], id?: string, wire = false) {
  pause();
  replayTo(engine, tick, frames.get(editor.get().project));
  for (const part of path) enterChip(part);
  const { active, project } = editor.get();
  const c = project.circuits[active]!;
  const target = c.parts.find((t) => t.id === id);
  if (!target) return;
  if (wire) {
    const w = c.wires.find((w) => w.to.part === id && w.to.pin === "i1");
    if (w) editor.set({ selection: [w.id] });
  } else selectLayer(target);
}
function apply(p: Project, sheet: string, id: string, words: number[] | string, pixel: number) {
  pause();
  commit(() => (typeof words === "string" ? programRV(p, words) : writeRom(p, sheet, id, words)));
  const next = editor.get().project;
  if (next === p) return;
  const pending = drafts.get(p);
  if (pending)
    drafts.set(next, sheet === "sequencer" ? { cpu: pending.cpu } : { gpu: pending.gpu });
  viewOf(next).set({ pixel });
  if (isStarCatch(next)) startGame(next, engine);
  else renderFrame(next, engine);
  requestFit();
}

const drafts = new WeakMap<Project, { gpu?: string; cpu?: string }>();
function Programs({ project: p }: { project: Project }) {
  const view = viewOf(p);
  const { pixel, cpu } = useStore(view, (s) => s);
  const [error, report] = useState("");
  const [draft, setDraft] = useState(() => drafts.get(p));
  const kern = draft?.gpu ?? readRom(p, "sequencer", "shader").map(shaderLine).join("\n");
  const rv = isRV(p);
  const asm =
    draft?.cpu ?? (rv ? rvSource(p) : readRom(p, "ifetch", "program").map(cpuLine).join("\n"));
  function run() {
    try {
      if (cpu) apply(p, "ifetch", "program", rv ? asm : assembleUpload(asm), pixel);
      else apply(p, "sequencer", "shader", assembleShader(kern), pixel);
    } catch (e) {
      report(e instanceof Error ? e.message : "Check the program.");
    }
  }
  return (
    <div data-pixel-code="">
      <select
        aria-label="Program"
        className="field"
        value={cpu ? "cpu" : "gpu"}
        onChange={(e) => {
          view.set({ cpu: e.target.value === "cpu" });
          report("");
        }}
      >
        <option value="gpu">GPU · four instructions</option>
        <option value="cpu">
          {rv
            ? "RISC-V · upload program"
            : isStarCatch(p)
              ? "MIPS · game program"
              : "MIPS · upload program"}
        </option>
      </select>
      <p>
        {cpu
          ? rv
            ? "Store 16 row masks at bytes 0–60. Write to byte 64 to start the GPU. Branch offsets count bytes."
            : "Store masks at bytes 0–60, then write byte 64 to launch the GPU. Branch offsets are in words."
          : "Each lane runs the same four instructions. Use mov, add, xor or and with x, y or a value from 0 to 7. Results wrap at 8. Start with mov to clear the previous result."}
      </p>
      <textarea
        className="field"
        aria-label={cpu ? (rv ? "RISC-V assembly" : "MIPS assembly") : "Shader assembly"}
        spellCheck={false}
        wrap="off"
        rows={cpu ? 16 : 5}
        value={cpu ? asm : kern}
        onChange={(e) => {
          const next = { ...draft, [cpu ? "cpu" : "gpu"]: e.target.value };
          drafts.set(p, next);
          setDraft(next);
          report("");
        }}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            run();
          }
        }}
      />
      {error && <p role="alert">{error}</p>}
      <button type="button" data-run-frame="" onClick={run}>
        Assemble and render
      </button>
      <p>
        {isStarCatch(p)
          ? "PC 0 waits for a frame interrupt. The handler starts at byte 16 and reads keys at byte 68."
          : "Pixel checks compare your output to the original sprite with the current shader."}{" "}
        This replaces the selected ROM and restarts the computer. Undo restores the previous
        program.
      </p>
    </div>
  );
}

function Journey({ project: p, px }: { project: Project; px: PixelTrace }) {
  const { x, y, row, value, expected, gate, register } = px;
  const { store, fill } = row,
    src = store?.producer;
  const bit = (row.mask >>> x) & 1;
  const rv = isRV(p);
  const rom = rv ? readRom(p, "ifetch", "program") : [];
  const canFix =
    !rv &&
    src &&
    !isStarCatch(p) &&
    !drafts.get(p)?.cpu &&
    src.word >>> 21 === 0x24000000 >>> 21 &&
    (src.word & 65535) === (row.mask & 65535) &&
    ((sprite[y]! >>> x) & 1) !== bit;
  const lane = lanePath(lanes(p), x, y);
  return (
    <div data-pixel-story="">
      <div data-point="">
        <strong>
          Pixel ({x}, {y})
        </strong>
        <span>{value === expected ? "Matches" : "Expected " + expected + " · got " + value}</span>
      </div>
      {canFix ? (
        <>
          <p>
            Bit {x} of row {y} is {bit}. The mask{" "}
            {bit ? "lets the colour through" : "blocks the colour"} at the AND gate.
          </p>
          <button
            type="button"
            data-run-frame=""
            onClick={() => {
              const words = readRom(p, "ifetch", "program");
              words[src.pc / 4] = (src.word ^ (1 << x)) >>> 0;
              apply(p, "ifetch", "program", words, y * 16 + x);
            }}
          >
            Fix bit {x} in the CPU program
          </button>
        </>
      ) : null}
      {src && (
        <button type="button" onClick={() => show(src.tick - 1, ["main", "memory"], "Result")}>
          <span>
            PC {src.pc} · {rv ? rvLine(rom[src.pc / 4] ?? 0) : cpuLine(src.word)}
          </span>
          <I.chevron size={13} />
        </button>
      )}
      {store && (
        <button
          type="button"
          title={rv ? rvLine(rom[store.pc / 4] ?? 0) : cpuLine(store.word)}
          onClick={() => show(store.tick, ["fabric"], "ram")}
        >
          <span>CPU store · byte {4 * y}</span>
          <code>0x{(store.value & 65535).toString(16).padStart(4, "0")}</code>
        </button>
      )}
      {fill && (
        <button type="button" onClick={() => show(fill.tick, ["fabric", "cache"], "line")}>
          <span>Cache fill · cycle {cycle(fill.tick)}</span>
          <code>
            bit {x} = {bit}
          </code>
        </button>
      )}
      <button type="button" onClick={() => show(px.tick - 1, lane, "R")}>
        <span>Lane {laneNumber(lanes(p), x, y)} · register R</span>
        <code>{register}</code>
      </button>
      <button type="button" onClick={() => show(px.tick - 1, lane, "ink", true)}>
        <span>Mask wire</span>
        <code>{bit ? "111" : "000"}</code>
      </button>
      <button type="button" onClick={() => show(px.tick - 1, lane, "ink")}>
        <span>AND gate</span>
        <code>
          {register} &amp; {bit ? 7 : 0} = {gate}
        </code>
      </button>
      <button type="button" onClick={() => show(px.tick)}>
        <span>Display · cycle {cycle(px.tick)}</span>
        <code>RGB {value.toString(2).padStart(3, "0")}</code>
      </button>
    </div>
  );
}

export function ComputerLab({ project: p }: { project: Project }) {
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const view = viewOf(p);
  const { pixel, tab } = useStore(view, (s) => s);
  const frame = frames.get(p),
    px = frame?.pixels[pixel];
  const game = isStarCatch(p);
  const tabs: View["tab"][] = game ? ["Game", "Pixel", "Bus", "Code"] : ["Pixel", "Bus", "Code"];
  const waits = frame?.bus.filter((e) => e.action === "Wait") ?? [],
    fills = frame?.bus.filter((e) => e.action === "Fill") ?? [];
  return (
    <div data-pixel-computer="">
      <div data-pixel-tabs="">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => view.set({ tab: t })}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Code" ? (
        <Programs key={p.updatedAt} project={p} />
      ) : (
        <>
          {frame?.fault && <p role="alert">{frame.fault}</p>}
          {frame && (tab === "Pixel" || tab === "Game") && (
            <>
              <div
                data-playing-board={tab === "Game" || undefined}
                data-frame-map=""
                aria-label="Recorded frame"
              >
                {Array.from({ length: 256 }, (_, i) => {
                  const point = frame.pixels[i];
                  return (
                    <button
                      type="button"
                      key={i}
                      tabIndex={i === pixel ? 0 : -1}
                      aria-current={i === pixel ? "true" : undefined}
                      data-wrong={(point && point.value !== point.expected) || undefined}
                      aria-label={"Pixel " + (i % 16) + ", " + (i >> 4)}
                      style={{ "--cell": RGB[point?.value ?? 0] } as CSSProperties}
                      onClick={() => pickPixel(p, i)}
                      onKeyDown={(e) => {
                        const d = (
                          { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -16, ArrowDown: 16 } as Record<
                            string,
                            number
                          >
                        )[e.key];
                        if (!d) return;
                        e.preventDefault();
                        e.stopPropagation();
                        const next = Math.min(255, Math.max(0, i + d));
                        pickPixel(p, next);
                        (e.currentTarget.parentElement?.children[next] as HTMLElement)?.focus();
                      }}
                    />
                  );
                })}
              </div>
              <div data-frame-status="">
                <span>Recorded frame</span>
                {frame.differences.length ? (
                  <button
                    type="button"
                    onClick={() =>
                      pickPixel(
                        p,
                        frame.differences.find((i) => i > pixel) ?? frame.differences[0]!,
                      )
                    }
                  >
                    {frame.differences.length} wrong · locate
                  </button>
                ) : (
                  <span>{frame.fault ? "Incomplete" : "256 match"}</span>
                )}
              </div>
              {tab === "Game" ? (
                <GameControls key={view.get().replay} project={p} />
              ) : (
                px && <Journey project={p} px={px} />
              )}
            </>
          )}
          {frame && tab === "Bus" && (
            <div data-bus-trace="">
              <strong>GPU waited {waits.length} CPU cycles</strong>
              <p>
                CPU reads and stores have priority. On a miss the GPU waits for the bus to fill its
                one-row cache. A CPU store invalidates the row.
              </p>
              <button
                type="button"
                onClick={() => show((waits[0]?.tick ?? 1) - 1, ["fabric", "arb"])}
              >
                Inspect arbiter <I.chevron size={14} />
              </button>
              <strong>
                {fills.length} fills ·{" "}
                {Math.max(0, frame.pixels.filter(Boolean).length - fills.length)} pixel reuses
              </strong>
              <p>
                CPU clock 1× · GPU clock ½×. Select an event to replay from{" "}
                {game ? "the frame start" : "reset"}.
              </p>
              <div data-bus-events="">
                {frame.bus.map((ev, i) => (
                  <button
                    type="button"
                    key={i}
                    aria-current={engine.ticks === ev.tick - 1 ? "step" : undefined}
                    onClick={() => show(ev.tick - 1)}
                  >
                    <code>{cycle(ev.tick)}</code>
                    <span>
                      {ev.action === "Wait"
                        ? "GPU waits"
                        : ev.action === "Fill"
                          ? "GPU fill"
                          : "CPU " + ev.action.toLowerCase()}
                    </span>
                    <code>
                      {ev.action === "Wait" ? "CPU @" + ev.value * 4 : "@" + ev.address * 4}
                    </code>
                  </button>
                ))}
              </div>
            </div>
          )}
          {computerExamples.has(p) && (
            <a data-link="" href="#/catch">
              Play Star Catch <I.chevron size={14} />
            </a>
          )}
          <button
            type="button"
            data-rerun=""
            onClick={() => {
              pause();
              if (game) {
                view.set({ tab: "Game", replay: (view.get().replay ?? 0) + 1 });
                startGame(p, engine);
              } else renderFrame(p, engine);
              requestFit();
            }}
          >
            <I.reset size={14} />
            {game ? "Restart game" : frame ? "Restart and render" : "Render frame"}
          </button>
        </>
      )}
    </div>
  );
}

export function VectorScope({ project: p }: { project: Project }) {
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const { pixel, tab } = useStore(viewOf(p), (s) => s);
  const frame = frames.get(p),
    px = frame?.pixels[pixel];
  if (!px || !frame) return null;
  const { x, y, row } = px;
  return (
    <>
      <div data-computer-summary="">
        <div>
          <strong>
            {isStarCatch(p) ? "Frame " + currentTurn(p)?.number : "One frame"} ·{" "}
            {cycle(frame.end - frame.start)} CPU cycles
          </strong>
          <span>
            {frame.reads} vector instructions ·{" "}
            {frame.bus.filter((e) => e.action === "Fill").length} cache fills ·{" "}
            {frame.bus.filter((e) => e.action === "Wait").length} wait cycles
          </span>
        </div>
        {computerExamples.has(p) && (
          <nav aria-label="GPU lanes">
            <span>Lanes</span>
            {[16, 64, 256].map((n) => (
              <a
                href={(isRV(p) ? "#/rvgpu/" : "#/computer/") + n}
                key={n}
                aria-current={lanes(p) === n ? "page" : undefined}
              >
                {n}
              </a>
            ))}
          </nav>
        )}
      </div>
      {tab === "Game" ? (
        <GameHistory project={p} />
      ) : (
        <section data-scope="" data-vector-scope="" aria-label="Shader execution">
          <header>
            <strong>
              Row {y} · {lanes(p)} lanes
            </strong>
            <span>Recorded register values</span>
            <button type="button" onClick={() => show(frame.end)}>
              Full frame
            </button>
          </header>
          <div data-vector-grid="">
            <span>Instruction</span>
            {row.steps[0]?.result.map((_, i) => (
              <button
                key={i}
                type="button"
                data-lane-index=""
                aria-pressed={i === x}
                onClick={() => pickPixel(p, y * 16 + i)}
              >
                {laneNumber(lanes(p), i, y)}
              </button>
            ))}
            {row.steps.map((step, j) => (
              <div key={j} data-vector-line="">
                <button
                  type="button"
                  onClick={() => show(step.tick)}
                  title={"Replay CPU cycle " + cycle(step.tick)}
                >
                  <code>{shaderLine(step.word)}</code>
                </button>
                {step.result.map((v, i) => (
                  <button
                    type="button"
                    key={i}
                    aria-pressed={x === i}
                    title={
                      "Inspect lane " +
                      laneNumber(lanes(p), i, y) +
                      " after " +
                      shaderLine(step.word)
                    }
                    onClick={() => {
                      pickPixel(p, 16 * y + i);
                      show(step.tick, lanePath(lanes(p), i, y), "R");
                    }}
                  >
                    {v}
                  </button>
                ))}
              </div>
            ))}
            <span>Output</span>
            {Array.from({ length: 16 }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-label={"Output pixel " + i}
                data-colour=""
                aria-pressed={x === i}
                onClick={() => pickPixel(p, 16 * y + i)}
              >
                <i
                  style={{ "--cell": RGB[frame.pixels[y * 16 + i]?.value ?? 0] } as CSSProperties}
                />
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export function ReturnToPixel({ project: p }: { project: Project }) {
  const { pixel, tab } = useStore(viewOf(p), (s) => s);
  const active = useStore(editor, (s) => s.active);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const result = active === "branch" && tab === "Game" ? lastDecision(p) : undefined;
  const point = frames.get(p)?.pixels[pixel];
  if (!point) return null;
  return (
    <>
      <button
        type="button"
        data-return-pixel=""
        onClick={() => {
          pause();
          openCircuit(p.main);
          requestFit();
        }}
      >
        <I.arrowLeft size={14} />
        {isStarCatch(p) && tab === "Game"
          ? "Back to game"
          : "Pixel (" + point.x + ", " + point.y + ")"}
      </button>
      {result && engine.ticks === result.compare.tick && (
        <div data-branch-result="">
          <strong>
            {result.compare.taken ? "Miss" : "Catch"} · frame {result.turn.number}
          </strong>
          <span>
            Ship A = {result.compare.left} · star B = {result.compare.right}
          </span>
          <span>
            PC {result.compare.pc} · <code>bne $2, $3</code>{" "}
            {result.compare.taken ? "took the branch" : "continued straight"}
          </span>
        </div>
      )}
    </>
  );
}

function GameControls({ project: p }: { project: Project }) {
  const [playing, play] = useState(false);
  const pending = useRef<Direction>(0);
  const turn = currentTurn(p);
  const running = useStore(editor, (s) => s.running);
  const blocked = running || !turn || finished(turn) || !!turn.frame.fault;
  function advance(input: Direction) {
    if (blocked) return;
    pause();
    if (playing) pending.current = input;
    else nextTurn(p, engine, input);
  }
  useEffect(() => {
    if (!playing || blocked) {
      pending.current = 0;
      if (playing) play(false);
      return;
    }
    const timer = window.setInterval(() => {
      if (
        editor.get().project !== p ||
        editor.get().active !== p.main ||
        document.hidden ||
        document.querySelector("dialog[open]") ||
        editor.get().running
      ) {
        play(false);
        return;
      }
      const step = nextTurn(p, engine, pending.current);
      pending.current = 0;
      if (step.frame.fault || step.frame.differences.length || finished(step)) play(false);
    }, 215);
    return () => window.clearInterval(timer);
  }, [playing, p, blocked]);
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        blocked ||
        document.querySelector("dialog[open]")
      )
        return;
      if (
        event.target instanceof Element &&
        event.target.closest("input,textarea,select,[contenteditable=true],[data-frame-map]")
      )
        return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat || playing) advance(event.key === "ArrowLeft" ? 1 : 2);
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });
  if (!turn) return null;
  const { frame, score, misses, input } = turn;
  const key = frame.bus.find((e) => e.action === "Load" && e.address === 17);
  const irq = frame.irq;
  const result = lastDecision(p);
  return (
    <div data-star-catch="">
      <header>
        <strong>{score >= 5 ? "You won!" : misses >= 3 ? "Game over" : "Star Catch"}</strong>
        <span>
          {score} / 5 caught · {3 - Math.min(3, misses)} lives
        </span>
      </header>
      <div data-game-pad="">
        <button type="button" aria-label="Move left" disabled={blocked} onClick={() => advance(1)}>
          <I.arrowLeft size={18} />
        </button>
        <button
          type="button"
          disabled={blocked}
          onClick={() => {
            pause();
            play(!playing);
          }}
        >
          {playing ? (
            <>
              <I.pause size={14} />
              Pause
            </>
          ) : (
            <>
              <I.play size={14} />
              Play
            </>
          )}
        </button>
        <button type="button" aria-label="Move right" disabled={blocked} onClick={() => advance(2)}>
          <I.arrowRight size={18} />
        </button>
      </div>
      <p>
        {finished(turn)
          ? "Rewind to try a different move, or restart the game."
          : "Catch five stars with ← and →. Pause to move one frame at a time or inspect any pixel."}
      </p>
      <div data-game-steps="">
        <button
          type="button"
          disabled={playing || running || !canRewind(p)}
          onClick={() => {
            pause();
            rewind(p, engine);
          }}
        >
          <I.arrowLeft size={14} />
          Rewind
        </button>
        <span>Frame {turn.number}</span>
        <button type="button" disabled={blocked || playing} onClick={() => advance(0)}>
          Step
          <I.step size={14} />
        </button>
      </div>
      <div data-pixel-story="">
        {result && (
          <>
            <button
              type="button"
              title={"Inspect bne $2, $3 at PC " + result.compare.pc}
              onClick={() => {
                play(false);
                pause();
                rewind(p, engine, result.turn.number);
                show(result.compare.tick, ["main", "alu", "core", "branch"]);
              }}
            >
              <strong>
                {result.compare.taken ? "Miss" : "Catch"} · frame {result.turn.number}
              </strong>
              <span>
                Ship {result.compare.left} · star {result.compare.right}
              </span>
              <I.chevron size={13} />
            </button>
            {result.compare.taken && result.previous && (
              <button
                type="button"
                onClick={() => {
                  play(false);
                  pause();
                  rewind(p, engine, result.previous!.number);
                }}
              >
                Retry the last move
                <I.arrowLeft size={14} />
              </button>
            )}
          </>
        )}
        {irq !== undefined && (
          <button
            type="button"
            onClick={() => {
              play(false);
              show(irq - 1, ["main", "ifetch", "interrupt"]);
            }}
          >
            Frame interrupt · cycle {cycle(irq)}
            <I.chevron size={13} />
          </button>
        )}
        {key && (
          <button
            type="button"
            onClick={() => {
              play(false);
              show(key.tick - 1, ["fabric", "keyboard"]);
            }}
          >
            Keyboard · {["Still", "Left", "Right"][input]}
            <code>lw @68 = {key.value}</code>
          </button>
        )}
      </div>
    </div>
  );
}

function GameHistory({ project: p }: { project: Project }) {
  const turns = recentTurns(p);
  const selected = currentTurn(p);
  return (
    <section data-scope="" data-vector-scope="" aria-label="Game replay">
      <header>
        <strong>Frame history</strong>
        <span>
          {turns.length === 1
            ? "Play or step to record up to 16 frames."
            : "Select a frame to rewind. Your next move replaces later frames."}
        </span>
      </header>
      <div data-game-strip="">
        {turns.map((turn, i) => {
          const previous = turns[i - 1];
          const event =
            previous && turn.score > previous.score
              ? "Catch"
              : previous && turn.misses > previous.misses
                ? "Miss"
                : null;
          return (
            <button
              key={turn.number}
              type="button"
              aria-label={"Replay frame " + turn.number}
              aria-pressed={turn === selected}
              onClick={() => {
                pause();
                const view = viewOf(p);
                view.set({ replay: (view.get().replay ?? 0) + 1 });
                rewind(p, engine, turn.number);
              }}
            >
              <span>{turn.number}</span>
              <svg viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
                {turn.frame.pixels.map((px) =>
                  px?.value ? (
                    <rect
                      key={px.y * 16 + px.x}
                      x={px.x}
                      y={px.y}
                      width="1"
                      height="1"
                      fill={RGB[px.value]}
                    />
                  ) : null,
                )}
              </svg>
              <span>{event ?? ["·", "←", "→"][turn.input]}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
