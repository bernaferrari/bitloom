import {
  type CSSProperties,
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
  useRef,
  useLayoutEffect,
} from "react";
import { MiniBeta } from "../cpu8/sim";
import { assemble } from "../cpu8/asm";
import { programUi } from "../cpu8/programCopy";
import type { Locale } from "../i18n";
import type { Project } from "../model/types";
import { controls, demoProgram, runConsoleProgram } from "../game/consoleProgram";
import { startRun, moveRun, tracks } from "../game/pixelRun";
import { unpackCartridge } from "../game/cartridge";
import { readCpuRecord, saveCpuRecord } from "../state/cpuWins";
import { editTape, readTape } from "./moveTape";
import { tapeCopy } from "./moveTapeCopy";
import { arcadeCopy, arcadeHelp } from "./arcadeCopy";
import { SignalCrewButton } from "./SignalCrew";
import { I } from "./icons";
import { machineText } from "./machineText";
import "./arcadeProgram.css";

export const movesCopy = {
  en: ["Turn my moves into code", "Run your moves, then edit a number to change the route."],
  pt: [
    "Transformar jogadas em código",
    "Execute suas jogadas e mude um número para alterar o caminho.",
  ],
  fr: [
    "Convertir mes coups en code",
    "Lance tes coups puis change un nombre pour modifier le trajet.",
  ],
  hi: ["मेरी चालों का कोड बनाओ", "अपनी चालें चलाओ, फिर रास्ता बदलने के लिए एक संख्या बदलो।"],
  "zh-CN": ["将操作转成代码", "运行你的操作，再改一个数字来改变路线。"],
  "zh-TW": ["將操作轉成程式碼", "執行你的操作，再改一個數字來改變路線。"],
} as const;
const symbols = ["↑", "→", "↓", "←", "A", "B"];
// Only update the recorder's exact two-line template when a move number changes.
// Leave pasted programs and player-written annotations alone.
function editedMove(previous: string, value: string, caret: number) {
  const start = value.lastIndexOf("\n", caret - 1) + 1;
  const head = value.slice(start, caret);
  if (!/^LDI\([0-5]$/.test(head)) return value;
  const tail = value.slice(caret);
  const match = /^, R0\)\nOUT\(R0\)  \| (up|right|down|left|flip|undo)(?=\n|$)/.exec(tail);
  if (!match) return value;
  const prefix = value.slice(0, caret - 1);
  if (previous !== prefix + tail && previous !== prefix + previous[caret - 1] + tail) return value;
  const move = Number(head.at(-1));
  const label = move === 4 ? "flip" : move === 5 ? "undo" : controls[move];
  return (
    value.slice(0, caret + match[0].length - match[1]!.length) + label + tail.slice(match[0].length)
  );
}
export interface Replay {
  board: number;
  keys: string[];
}
function readDraft(id: string, board: number) {
  const starter = id === "main" && board === 0 ? demoProgram : "HALT()";
  try {
    return localStorage.getItem("logigood:arcade-program:" + id + ":" + board) ?? starter;
  } catch {
    return starter;
  }
}
export function ArcadeProgram({
  cpu,
  onCpuWin,
  locale,
  custom,
  onReplay,
  powered,
  cartridge,
  recording,
  onEditRecording,
  initialBoard = 0,
}: {
  cpu?: Project;
  onCpuWin?: () => void;
  locale: Locale;
  custom: boolean;
  cartridge?: string;
  recording?: string;
  onEditRecording: (source: string) => void;
  initialBoard?: number;
  onReplay: (r: Replay) => void;
  powered: boolean;
}) {
  const t = machineText(locale);
  const help = arcadeHelp[locale];
  const [tip, add, back, cleared, instructions, left, retry, bestProgram, backRecording] =
    arcadeCopy[locale];
  const id = cartridge ?? "main";
  const maps = useMemo(() => {
    const layout = unpackCartridge(cartridge);
    return layout ? [layout.join("")] : tracks;
  }, [cartridge]);
  const [usingRecording, setUsingRecording] = useState(recording !== undefined);
  const [draft, setDraft] = useState<string>();
  const [best, setBest] = useState(() => readCpuRecord(id, initialBoard));
  const [source, setSource] = useState(() => recording ?? readDraft(id, initialBoard));
  const tape = useMemo(() => readTape(source), [source]);
  const [edit, setEdit] = useState<{ mode: "replace"; index: number } | { mode: "add" }>();
  const [changed, setChanged] = useState<number>();
  const selected = edit?.mode === "replace" ? edit.index : undefined;
  const words = tapeCopy[locale];
  const [result, setResult] = useState<ReturnType<typeof runConsoleProgram>>();
  const [mine, setMine] = useState(!!cpu);
  const [board, setBoard] = useState(initialBoard);
  const [cursor, setCursor] = useState(0);
  const [playing, setPlaying] = useState(false);
  const steps = result?.steps ?? [];
  // Preview instruction positions without moving the robot or writing scores.
  // Player-built hardware runs only on an explicit Run or Step.
  const preview = useMemo(() => (mine ? undefined : runConsoleProgram(source)), [mine, source]);
  const timeline = result?.steps ?? preview?.steps ?? [];
  const traceLabel = rowLabel(cursor);
  function rowLabel(index: number) {
    const event = timeline[index - 1];
    if (!event) return t.rewind;
    const move = event.output === undefined ? "" : " · " + words.keys[event.output];
    return event.instruction + move;
  }
  function switchBoard(n: number) {
    setBoard(n);
    setUsingRecording(false);
    setDraft(undefined);
    setBest(readCpuRecord(id, n));
    setSource(readDraft(id, n));
    reset(n);
  }
  function seek(index: number) {
    if (!powered) return;
    setPlaying(false);
    setEdit(undefined);
    setChanged(undefined);
    if (!result) setResult(preview);
    select(index, timeline);
  }
  const [outcome, setOutcome] = useState<{ remaining: number; count: number }>();
  function select(n: number, list = steps, b = board) {
    setCursor(n);
    const keys: string[] = [];
    let run = startRun(b, maps);
    let count = 0;
    for (const step of list.slice(0, n)) {
      count++;
      if (step.output === undefined) continue;
      const key = controls[step.output]!;
      keys.push(key);
      run = moveRun(run, key, undefined, maps);
      if (!run.bolts.length) break;
    }
    onReplay({ board: b, keys });
    const remaining = run.bolts.length;
    setOutcome(!remaining || (n > 0 && n === list.length) ? { remaining, count } : undefined);
    if (!remaining) {
      const record = { source, instructions: count };
      if (saveCpuRecord(id, b, record)) {
        setBest(record);
        onCpuWin?.();
      }
    }
  }
  function reset(b = board) {
    setEdit(undefined);
    setChanged(undefined);
    setResult(undefined);
    setPlaying(false);
    select(0, [], b);
  }
  function execute(animate: boolean) {
    setEdit(undefined);
    setChanged(undefined);
    if (playing) {
      setPlaying(false);
      return;
    }
    if (result && !result.error && cursor < steps.length) {
      if (animate) setPlaying(true);
      else select(cursor + 1);
      return;
    }
    const next = preview ?? runConsoleProgram(source, cpu);
    setResult(next);
    select(animate || !next.steps.length ? 0 : 1, next.steps);
    setPlaying(animate && next.steps.length > 0);
  }
  const advance = useEffectEvent(() => select(cursor + 1));
  const stepCount = steps.length;
  useEffect(() => {
    if (!playing || !powered) return;
    if (cursor >= stepCount) {
      setPlaying(false);
      return;
    }
    // Keep short demonstrations readable without making long routes tedious.
    const delay = Math.max(80, Math.min(420, 6000 / stepCount));
    const timer = setTimeout(advance, delay);
    return () => clearTimeout(timer);
  }, [playing, powered, cursor, stepCount]);
  const row = steps[cursor - 1];
  const sourceBox = useRef<HTMLTextAreaElement>(null);
  // A saved chip exposes its program counter and outputs, not its private
  // registers. The harness verifies the trace against these reference values.
  const { lines, snapshots } = useMemo(() => {
    if (!result?.steps.length) return { lines: [], snapshots: [] };
    const { words, lines } = assemble(source);
    const cpu = new MiniBeta(words);
    return {
      lines,
      snapshots: result.steps.map(() => {
        const written = cpu.step().wrote?.reg;
        return { values: Array.from(cpu.regs), written };
      }),
    };
  }, [result, source]);
  const snapshot = snapshots[cursor - 1];
  const activeLine = row && lines[row.pc];
  const edited = selected ?? changed;
  const highlight = edited === undefined ? activeLine : edited * 2 + 1;
  const current =
    activeLine && tape && activeLine <= tape.length * 2
      ? Math.floor((activeLine - 1) / 2)
      : undefined;
  const focus = edited ?? current;
  const track = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const rail = track.current;
    if (!rail) return;
    const item = rail.children[focus ?? (activeLine ? rail.children.length - 1 : 0)] as
      | HTMLElement
      | undefined;
    if (!item) return;
    if (
      item.offsetLeft < rail.scrollLeft ||
      item.offsetLeft + item.offsetWidth > rail.scrollLeft + rail.clientWidth
    )
      rail.scrollLeft = item.offsetLeft - (rail.clientWidth - item.offsetWidth) / 2;
  }, [focus, activeLine, tape]);
  useLayoutEffect(() => {
    const box = sourceBox.current;
    if (!box || !highlight) return;
    const style = getComputedStyle(box);
    const height = parseFloat(style.lineHeight);
    const top = parseFloat(style.paddingTop) + (highlight - 1) * height;
    const span = edited === undefined ? height : 2 * height;
    if (top < box.scrollTop || top + span > box.scrollTop + box.clientHeight)
      box.scrollTop = top - (box.clientHeight - span) / 2;
  }, [highlight, edited]);
  function explain() {
    if (!tape) return tip;
    if (!activeLine) return tape.length ? words.start : words.empty;
    if (current === undefined) return words.stopped;
    const move = tape[current]!;
    return (row?.output === undefined ? (playing ? words.auto : words.loaded) : words.sent).replace(
      "{n}",
      move + " (" + symbols[move] + " " + words.keys[move] + ")",
    );
  }
  function change(value: string) {
    setSource(value);
    reset();
    if (draft !== undefined) return;
    if (usingRecording) return onEditRecording(value);
    try {
      localStorage.setItem("logigood:arcade-program:" + id + ":" + board, value);
    } catch {
      /* Keep the current editor usable. */
    }
  }
  function insert(i: number) {
    const halt = source.search(/^[ \t]*(?:[a-z_]\w*:[ \t]*)*halt\s*\(/im);
    const before = halt === -1 ? source : source.slice(0, halt);
    const after = halt === -1 ? "HALT()" : source.slice(halt);
    return (
      before + (before && !before.endsWith("\n") ? "\n" : "") + `LDI(${i}, R0)\nOUT(R0)\n` + after
    );
  }
  const choosing = edit !== undefined || (tape?.length === 0 && !result);
  const nextBoard =
    !custom && board + 1 < tracks.length && outcome?.remaining === 0 && !playing && !choosing;
  function closePicker() {
    setEdit(undefined);
    const rail = track.current;
    const button =
      selected !== undefined
        ? rail?.children[selected]
        : rail?.parentElement?.querySelector("[data-add-move]");
    if (button instanceof HTMLButtonElement) button.focus({ preventScroll: true });
  }
  const alert = result?.error;
  return (
    <section
      data-arcade-program=""
      onKeyDown={(event) => {
        if (event.key === "Escape" && edit) {
          event.preventDefault();
          closePicker();
        }
      }}
    >
      <div>
        <b>
          {selected !== undefined
            ? words.replace.replace("{n}", String(selected + 1))
            : choosing
              ? add
              : programUi(locale, "code")}
        </b>
        {!custom && !usingRecording && (
          <select
            value={board}
            aria-label={t.chooseBoard}
            onChange={(e) => switchBoard(Number(e.target.value))}
          >
            {tracks.map((_, i) => (
              <option key={i} value={i}>
                Pixel Run · {i + 1}
                {readCpuRecord(id, i) ? " ✓" : ""}
              </option>
            ))}
          </select>
        )}
      </div>
      <div data-tape="" data-long={(tape?.length ?? 0) >= 4}>
        <div data-move-track="" ref={track}>
          {!tape?.length && <small>{tape ? words.move : "Mini-Beta"}</small>}
          {tape?.map((value, index) => (
            <button
              type="button"
              data-move-slot={index}
              data-inserted={changed === index}
              disabled={playing}
              key={index}
              aria-pressed={selected === index}
              aria-current={current === index ? "step" : undefined}
              aria-label={words.move + " " + (index + 1) + " · " + words.keys[value]}
              onClick={() => {
                setChanged(undefined);
                setEdit(selected === index ? undefined : { mode: "replace", index });
              }}
            >
              {symbols[value]}
            </button>
          ))}
        </div>
        {selected !== undefined ? (
          <button
            type="button"
            data-remove-move=""
            title={words.remove}
            aria-label={words.remove}
            onClick={() => {
              change(editTape(source, selected));
            }}
          >
            <I.trash /> <span>{words.remove}</span>
          </button>
        ) : (
          <button
            type="button"
            data-add-move=""
            disabled={playing}
            aria-expanded={choosing}
            aria-label={add}
            title={add}
            onClick={() => {
              setChanged(undefined);
              setEdit(edit?.mode === "add" ? undefined : { mode: "add" });
            }}
          >
            <I.plus />
            <span>{add}</span>
          </button>
        )}
      </div>
      <div data-guide-slot="">
        {choosing ? (
          <div
            data-command-map=""
            role="group"
            aria-label={selected === undefined ? add : words.change}
          >
            {symbols.map((s, i) => {
              const value = selected === undefined ? insert(i) : editTape(source, selected, i);
              const label =
                (selected === undefined ? add : words.change) + " " + i + " · " + words.keys[i];
              return (
                <button
                  type="button"
                  key={s}
                  title={label}
                  aria-label={label}
                  aria-pressed={selected === undefined ? undefined : tape?.[selected] === i}
                  onClick={() => {
                    closePicker();
                    if (value === source || (selected !== undefined && tape?.[selected] === i))
                      return;
                    change(value);
                    setChanged(selected ?? tape?.length);
                  }}
                  disabled={value.length > 4096}
                >
                  <span>{i}</span> {s}
                </button>
              );
            })}
          </div>
        ) : alert ? (
          <p role="alert">{alert.includes("IN is unavailable") ? help[6] : alert}</p>
        ) : outcome && (!tape || current === undefined) ? (
          <p role="status" data-cpu-result={outcome.remaining === 0 ? "won" : "incomplete"}>
            {outcome.remaining === 0
              ? `✓ ${cleared} · ${outcome.count} ${instructions}`
              : `${left} · ${outcome.remaining}. ${retry}`}
            {outcome.remaining === 0 && <span data-cpu-scoring="">{help[4]}</span>}
          </p>
        ) : (
          <p data-move-caption="" aria-live={playing ? "off" : "polite"}>
            {explain()}
          </p>
        )}
      </div>
      <div data-controls="">
        <button type="button" disabled={!powered} onClick={() => execute(true)}>
          {playing ? <I.pause /> : <I.play />}
          {programUi(locale, playing ? "pause" : "run")}
        </button>
        <button type="button" disabled={!powered || playing} onClick={() => execute(false)}>
          <I.step />
          {programUi(locale, "step")}
        </button>
        <button type="button" aria-label={programUi(locale, "reset")} onClick={() => reset()}>
          <I.reset />
        </button>
      </div>
      <textarea
        ref={sourceBox}
        wrap="off"
        data-active-line={activeLine}
        data-edit-line={edited === undefined ? undefined : highlight}
        style={highlight ? ({ "--cpu-row": highlight - 1 } as CSSProperties) : undefined}
        spellCheck={false}
        autoCapitalize="off"
        maxLength={4096}
        aria-label={programUi(locale, "code")}
        value={source}
        onChange={(e) => {
          const box = e.currentTarget;
          const caret = box.selectionStart;
          const next = editedMove(source, box.value, caret);
          if (next !== box.value) {
            box.value = next;
            box.setSelectionRange(caret, caret);
          }
          change(next);
        }}
      />
      <div data-scrubber="" data-dense={timeline.length > 12}>
        <div data-instruction="">
          <code aria-live={playing ? "off" : "polite"}>
            {row
              ? (activeLine ? programUi(locale, "line", { n: activeLine }) + " · " : "") +
                "PC " +
                row.pc +
                " · " +
                row.instruction +
                (row.output !== undefined ? " " + symbols[row.output] : "")
              : timeline.length
                ? words.trace
                : programUi(locale, "step")}
          </code>
          <span>
            {cursor} / {timeline.length}
          </span>
        </div>
        <div
          data-seek=""
          style={
            {
              "--played": (timeline.length ? (cursor / timeline.length) * 100 : 0) + "%",
            } as CSSProperties
          }
        >
          <div data-events="" aria-hidden="true">
            {timeline.map((event, i) => (
              <span
                key={i}
                data-sent={event.output !== undefined}
                data-past={i < cursor}
                style={{ "--at": ((i + 1) / timeline.length) * 100 + "%" } as CSSProperties}
              >
                {event.output === undefined ? "" : symbols[event.output]}
              </span>
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={timeline.length}
            value={cursor}
            disabled={!powered || !timeline.length}
            aria-label={t.rewind}
            aria-valuetext={cursor + " / " + timeline.length + " · " + traceLabel}
            onChange={(e) => seek(e.currentTarget.valueAsNumber)}
          />
        </div>
      </div>
      <div data-cpu-best="">
        {nextBoard ? (
          <button type="button" data-next-program="" onClick={() => switchBoard(board + 1)}>
            {words.next} · {board + 2} <I.arrowRight size={15} />
          </button>
        ) : cpu ? (
          <label>
            <input
              type="checkbox"
              checked={mine}
              onChange={(e) => {
                setMine(e.target.checked);
                reset();
              }}
            />{" "}
            Mini-Beta · {t.yourChip}
          </label>
        ) : (
          <small>Mini-Beta · {t.builtIn}</small>
        )}
        {best && (
          <button
            type="button"
            aria-pressed={draft !== undefined}
            onClick={() => {
              if (draft === undefined) {
                setDraft(source);
                setSource(best.source);
              } else {
                setSource(draft);
                setDraft(undefined);
              }
              reset();
            }}
          >
            {draft === undefined
              ? bestProgram + " · " + best.instructions
              : usingRecording
                ? backRecording
                : back}
          </button>
        )}
      </div>
      <details data-arcade-help="">
        <summary>
          {help[0]} · {programUi(locale, "registers")}
        </summary>
        <div data-cpu-registers="" aria-label={programUi(locale, "registers")}>
          {mine && cpu && <small>{help[7]}</small>}
          {(snapshot?.values ?? [0, 0, 0, 0]).map((value, i) => (
            <span data-written={i === snapshot?.written} key={i}>
              R{i} <b>{value}</b>
            </span>
          ))}
        </div>
        <p>{help[1]}</p>
        <p>{help[2]}</p>
        <p>{help[3]}</p>
        <p>{help[5]}</p>
        <SignalCrewButton locale={locale} cpu={cpu} onOpen={() => setPlaying(false)} />
      </details>
    </section>
  );
}
