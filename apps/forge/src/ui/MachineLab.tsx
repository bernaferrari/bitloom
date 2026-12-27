import {machineKind} from "../game/machineWorkbench";
import {MachineExplorer} from "./MachineExplorer";
import { ColourGatePicker } from "./ColourGatePicker";
import {DuoLab} from "./DuoLab";
import {isDuo} from "../game/duoPrograms";
import { ComputerLab } from "./PixelComputer";
import { isPixelComputer } from "../game/pixelComputer";
import { CoreLab } from "./CoreLab";
import { isCoreArray } from "../game/coreArray";
import { isPipelineCpu } from "../game/pipelineCpu";
import { PipelineLab } from "./PipelineLab";
import { isMipsDatapath } from "../game/mipsDatapath";
import { isMips } from "../game/mips";
import {
  type CSSProperties,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { followPin, selectLayer } from "../canvas/reveal";
import { cpuPins, debugCpu, programs, replayInstruction } from "../cpu8/debugger";
import { junctionExamples } from "../game/junction";
import { processors } from "../game/processor";
import type { Project } from "../model/types";
import { RGB } from "../render/PartBody";
import {
  exploreStates,
  replayPath,
  stateNumber,
  synchronousMachine,
  type StateTable,
} from "../sim/stateTable";
import { editor, engine, requestFit, stepClock, type Camera } from "../state/editor";
import { openJunction } from "../state/starter";
import { MipsLab } from "./MipsLab";
import { I } from "./icons";
import { useLabText } from "./labText";
import "./machineLab.css";

export function labKind(project: Project, active: string) {
  if (project.levelId || project.workshop || project.main !== active) return null;
  if (isDuo(project)) return "duo";
  if (isPixelComputer(project)) return "computer";
  if (isCoreArray(project)) return "cores";
  if (isPipelineCpu(project)) return "pipeline";
  if (isMips(project) || isMipsDatapath(project)) return "mips";
  if (cpuPins(project)) return "cpu";
  if (
    project.pictureActivity &&
    project.circuits[active]?.parts.some(
      (p) => p.id === project.pictureActivity?.display && p.kind === "screen",
    )
  )
    return "pixels";
  return synchronousMachine(project) ? "states" : null;
}

const pause = () => editor.set({ running: false, slowmo: false });
const titles = {
  duo: "Concurrency",
  computer: "Pixel debugger",
  cores: "Compare cores",
  pipeline: "Pipeline",
  mips: "Mini MIPS",
  cpu: "CPU debugger",
  pixels: "Pixel inspector",
  states: "State table",
} as const;
/** These still explain some hardware detail in English. */
const partlyEnglish = new Set<string>(["duo", "computer", "pipeline", "mips"]);

export function MachineLab({
  project,
  kind,
  compact = false,
}: {
  project: Project;
  kind: keyof typeof titles;
  compact?: boolean;
}) {
  const { t, locale } = useLabText();
  const [open, setOpen] = useState(false);
  const previousView = useRef<Camera | null>(null);
  function showLab() {
    if ((kind === "duo" || kind === "mips" || kind === "computer" || kind === "pipeline") && editor.get().view === "2d") {
      previousView.current = editor.get().camera;
      requestFit();
    }
    setOpen(true);
  }
  function hideLab() {
    if (previousView.current) editor.set({ camera: previousView.current });
    previousView.current = null;
    setOpen(false);
  }
  const explorer=compact && machineKind(project);
  const body = (
    <section data-machine-lab={kind}>
      {kind !== "mips" && (
        <h2>
          <I.route size={17} />
          {t(titles[kind])}
          {compact && (
            <button type="button" aria-label={t("Close")} onClick={explorer ? ()=>{setOpen(false); requestFit()} : ()=>setOpen(false)}>
              <I.x size={16} />
            </button>
          )}
        </h2>
      )}
      {explorer && (
        <details data-compact-explorer="" onToggle={()=>{if(open)requestFit()}}>
          <summary>{t("Explore and edit")}</summary>
          <MachineExplorer kind={explorer} compact />
        </details>
      )}
      {kind==="duo"?<DuoLab project={project} close={compact?hideLab:undefined}/>:kind === "computer" ? (
        <ComputerLab project={project}/>
      ) : kind === "cores" ? (
        <CoreLab project={project}/>
      ) : kind === "pipeline" ? (
        <PipelineLab project={project} close={compact ? hideLab : undefined} />
      ) : kind === "mips" ? (
        <MipsLab project={project} close={compact ? hideLab : undefined} />
      ) : kind === "cpu" ? (
        <Processor project={project} />
      ) : kind === "pixels" ? (
        <Pixels project={project} />
      ) : (
        <StateLab project={project} />
      )}
      {locale !== "en" && partlyEnglish.has(kind) && (
        <p data-language-note="">{t("Some technical details in this lab are only in English.")}</p>
      )}
    </section>
  );
  return compact ? (
    <div data-machine-popup={kind} data-open={open}>
      <button type="button" hidden={open} aria-expanded={open} onClick={showLab}>
        <I.route size={16} />
        {kind==="mips"&&isMipsDatapath(project)?t("Program"):t(titles[kind])}
      </button>
      <div hidden={!open}>{body}</div>
    </div>
  ) : (
    body
  );
}

function scrollActive(el: HTMLElement | null) {
  const row = el?.querySelector<HTMLElement>('[aria-current="step"]');
  if (!el || !row) return;
  if (
    row.offsetTop < el.scrollTop ||
    row.offsetTop + row.offsetHeight > el.scrollTop + el.clientHeight
  )
    el.scrollTop = row.offsetTop - el.clientHeight / 2;
}

// Inspector selection and drilling into chips unmount the idle panel.
const cursors = new WeakMap<Project, { program: number; index: number }>();
function Processor({ project }: { project: Project }) {
  const { t } = useLabText();
  const saved = cursors.get(project);
  const [program, setProgram] = useState(saved?.program ?? 0);
  const [cursor, setCursor] = useState({ index: saved?.index ?? 0, project });
  const run = useMemo(() => debugCpu(project, program), [project, program]);
  const list = useRef<HTMLDivElement>(null);
  const index = Math.min(cursor.index, run.cycles.length - 1);
  const frame = run.cycles[index];
  const main = project.circuits[project.main]!;
  const pins = cpuPins(project)!;
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const pc = main.parts.find((p) => p.label === "PC");
  const livePC = pc && engine.value(engine.netAt(pc.id, "i", "in"), 8);
  const live =
    frame &&
    project === cursor.project &&
    livePC &&
    !livePC.u &&
    livePC.v === frame.pc &&
    engine.getInput(pins.ir) === frame.word &&
    engine.getInput(pins.clock) === 0;
  useEffect(() => scrollActive(list.current), [index, program]);
  function go(i: number, p = program) {
    pause();
    const trace = p === program ? run : debugCpu(project, p);
    replayInstruction(engine, project, trace.cycles, i);
    cursors.set(project, { program: p, index: i });
    setProgram(p);
    setCursor({ index: i, project });
  }
  const fail = run.failure;
  const target = frame?.mismatch
    ? "regs"
    : frame?.nextPc !== frame?.want.nextPc
      ? "PC"
      : frame?.outen !== Number(frame?.want.out !== undefined)
        ? "OUTEN"
        : frame?.inrd !== Number(frame?.want.inrd)
          ? "INRD"
          : "OUT";
  const source = main.parts.find((p) => p.id === target || p.label === target);
  return (
    <>
      <div data-options="">
        {programs.map((p, i) => (
          <button key={p.name} type="button" aria-pressed={i === program} onClick={() => go(0, i)}>
            {p.name}
          </button>
        ))}
      </div>
      {fail ? (
        <button type="button" data-fail="" onClick={() => go(Math.max(0, fail.at))}>
          {fail.at < 0 ? t("Reset failed") : t("First mismatch · cycle {n}", { n: fail.at + 1 })}{" "}
          <I.arrowRight size={14} />
        </button>
      ) : (
        <div data-pass="">
          <I.check size={15} />
          {t("{n} cycles match Mini-Beta", { n: run.cycles.length })}
        </div>
      )}
      {frame && (
        <>
          <div data-controls="">
            <button
              type="button"
              aria-label={t("Previous instruction")}
              disabled={index === 0}
              onClick={() => go(index - 1)}
            >
              <I.arrowLeft size={16} />
            </button>
            <span>
              {t("Cycle {n} / {total}", { n: index + 1, total: run.cycles.length })}
            </span>
            <button
              type="button"
              data-primary=""
              onClick={() => go(!live ? index : index === run.cycles.length - 1 ? 0 : index + 1)}
            >
              {t(!live ? "Replay" : index === run.cycles.length - 1 ? "Restart" : "Step")}{" "}
              <I.step size={15} />
            </button>
          </div>
          <div data-columns="">
            <span>PC</span>
            <span>{t("Instruction")}</span>
            <span>{t("Result")}</span>
          </div>
          <div data-rows="" ref={list}>
            {run.cycles.map((f, i) => (
              <button
                key={i}
                type="button"
                aria-current={i === index ? "step" : undefined}
                onClick={() => go(i)}
              >
                <span>{String(f.pc).padStart(2, "0")}</span>
                <span>{f.text.replace("(", " ").replace(")", "").replaceAll(", ", ",")}</span>
                <b>
                  {!f.ok
                    ? "!"
                    : f.outen === 1
                      ? "↗ " + f.out
                      : f.write
                        ? "R" + f.write.reg + "=" + f.write.value
                        : "→ " + f.nextPc}
                </b>
              </button>
            ))}
          </div>
          {frame.registers && (
            <>
              <h3>{t("Before the clock edge")}</h3>
              <div data-registers="">
                {frame.registers.map((v, r) => {
                  const writer = run.cycles
                    .slice(0, index)
                    .map((f) => f.write?.reg)
                    .lastIndexOf(r);
                  const next =
                    frame.write?.reg === r
                      ? (frame.mismatch?.actual ?? frame.write.value)
                      : undefined;
                  return (
                    <button
                      type="button"
                      key={r}
                      disabled={writer < 0}
                      title={
                        writer >= 0
                          ? t("Go to last write · cycle {n}", { n: writer + 1 })
                          : t("Initial value")
                      }
                      onClick={() => go(writer)}
                    >
                      <span>R{r}</span>
                      <b>
                        {v}
                        {next !== undefined && <em> → {next}</em>}
                      </b>
                    </button>
                  );
                })}
              </div>
            </>
          )}
          {frame.ok && (
            <p>
              {!live
                ? t("Replay this cycle to sync the board.")
                : frame.outen === 1
                  ? t("Output enabled. OUT carries {n}.", { n: String(frame.out) })
                  : frame.text.startsWith("HALT")
                    ? t("Halted. The PC stays at {n}.", { n: String(frame.pc) })
                    : frame.nextPc !== Number(frame.pc) + 1
                      ? t("Branch taken. The next instruction is at {n}.", { n: String(frame.nextPc) })
                      : frame.write
                        ? t("The next edge writes {value} to R{reg}.", frame.write)
                        : t("The PC advances to {n}.", { n: String(frame.nextPc) })}
            </p>
          )}
          {frame.ok && frame.registers && index > 0 && (
            <p>{t("Choose a register to find its last write.")}</p>
          )}
        </>
      )}
      {fail && (!frame || !frame.ok) && (
        <>
          <p role="alert">
            {fail.message} {fail.cause}
          </p>
          {source && (
            <button type="button" data-link="" onClick={() => selectLayer(source)}>
              {t("Inspect {name}", { name: source.label || t("register inputs") })} <I.arrowRight size={14} />
            </button>
          )}
        </>
      )}
      {main.parts.some((p) => p.kind === "chip") && (
        <>
          <h3>{t("Look inside")}</h3>
          <div data-units="">
            {main.parts
              .filter((p) => p.kind === "chip")
              .map((part) => {
                const chip = project.circuits[String(part.props.circuit)];
                if (!chip) return null;
                const input = chip.parts.find((p) => p.kind === "probe");
                return (
                  <button
                    type="button"
                    key={part.id}
                    onClick={() => (input ? followPin(part, input.id) : selectLayer(part))}
                  >
                    <I.chip size={14} />
                    {chip.name}
                    <I.chevron size={13} />
                  </button>
                );
              })}
          </div>
        </>
      )}
      {!processors.has(project) && (
        <p>{t("Choosing a cycle resets simulation and replays the program.")}</p>
      )}
    </>
  );
}

function StateLab({ project }: { project: Project }) {
  const { t } = useLabText();
  const sample = junctionExamples.get(project);
  const [requested, setRequested] = useState<Project | null>(null);
  const ready = !!sample || requested === project;
  const table = useMemo(() => (ready ? exploreStates(project) : null), [project, ready]);
  return (
    <>
      {sample && (
        <>
          <div data-options="">
            {([5, 10, 20] as const).map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={sample.count === n}
                onClick={() => openJunction(n, sample.flat)}
              >
                {t("{n} states", { n })}
              </button>
            ))}
          </div>
          <div data-options="">
            {[false, true].map((flat) => (
              <button
                key={String(flat)}
                type="button"
                aria-pressed={sample.flat === flat}
                onClick={() => openJunction(sample.count, flat)}
              >
                {flat ? t("Gates") : "ROM"}
              </button>
            ))}
          </div>
        </>
      )}
      {table ? (
        <States table={table} />
      ) : ready ? (
        <p>{t("Unknown initial state. Check the clock and register inputs.")}</p>
      ) : (
        <button data-link="" type="button" onClick={() => setRequested(project)}>
          {t("Find reachable states")} <I.arrowRight size={16} />
        </button>
      )}
    </>
  );
}

function States({ table }: { table: StateTable }) {
  const { t } = useLabText();
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const list = useRef<HTMLDivElement>(null);
  const bit = table.input ? engine.getInput(table.input.id) : 0;
  const value = stateNumber(engine, table);
  const current = table.rows.find((r) => r.state === value);
  const next = current?.edges[bit]?.next;
  useEffect(() => scrollActive(list.current), [value]);
  return (
    <>
      <div data-controls="">
        <b>
          S{value ?? "?"} → S{next ?? "?"}
        </b>
        <button
          type="button"
          data-primary=""
          onClick={() => {
            pause();
            stepClock();
          }}
        >
          {t("Step")} <I.step size={15} />
        </button>
      </div>
      {table.input && (
        <button
          type="button"
          role="switch"
          aria-checked={!!bit}
          data-request=""
          onClick={() => engine.setInput(table.input!.id, 1 - bit)}
        >
          {table.input.label || t("Input")}
          <b>{t(bit ? "On" : "Off")}</b>
        </button>
      )}
      <div data-columns="">
        <span>{t("State")}</span>
        <span>{t(table.input ? "If 0" : "Next")}</span>
        {table.input && <span>{t("If 1")}</span>}
        <span>{t("Lights")}</span>
      </div>
      <div ref={list} data-rows="">
        {table.rows.map((r) => (
          <button
            type="button"
            key={r.state}
            aria-current={value === r.state ? "step" : undefined}
            aria-label={t("Go to state {n}", { n: r.state })}
            onClick={() => {
              pause();
              replayPath(engine, table, r.path, bit);
            }}
          >
            <b>S{r.state}</b>
            {r.edges.map((e, i) => (
              <span key={i} data-live={bit === i}>
                {e.next === null ? "?" : "S" + e.next}
              </span>
            ))}
            <span data-lights="">
              {r.edges[bit]?.lights.map((on, i) => (
                <i
                  key={i}
                  title={table.lights[i]?.label + " · " + on}
                  style={
                    {
                      "--lamp": String(table.lights[i]?.props.color ?? "var(--sig-high)"),
                    } as CSSProperties
                  }
                  data-lit={on}
                >
                  {on === "X" ? "?" : ""}
                </i>
              ))}
            </span>
          </button>
        ))}
      </div>
      {!!table.noReturn.length && (
        <p role="alert">
          {t("No path back to reset from {list}.", {
            list: table.noReturn.map((v) => "S" + v).join(", "),
          })}
        </p>
      )}
      <p>{t("Choose a state to reset and replay the shortest path to it.")}</p>
    </>
  );
}

function Pixels({ project }: { project: Project }) {
  const { t } = useLabText();
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const screen = project.circuits[project.main]!.parts.find(
    (p) => p.id === project.pictureActivity!.display,
  )!;
  const state = engine.nodeAt(screen.id)?.state;
  const size = 1 << Math.max(2, Math.min(5, Number(screen.props.res ?? 4) || 4));
  const read = (pin: string) => {
    const v = engine.value(engine.netAt(screen.id, pin, "in"), pin === "c" ? 3 : 5);
    return v.u ? null : v.v;
  };
  const x = read("x"),
    y = read("y"),
    color = read("c");
  const go = (ticks: number) => {
    pause();
    for (let i = 0; i < ticks; i++) stepClock();
  };
  const painted = state?.fbWritten?.reduce((acc, n) => acc + n, 0) ?? 0;
  const driver = (pin: string) => {
    const c = project.circuits[project.main]!;
    const from = c.wires.find((w) => w.to.part === screen.id && w.to.pin === pin)?.from;
    const part = from && c.parts.find((p) => p.id === from.part);
    if (part && from) followPin(part, from.pin);
    else selectLayer(screen);
  };
  return (
    <>
      <div data-controls="">
        <span>
          {t("{n} / {total} written", { n: painted, total: size * size })}
        </span>
        <button type="button" data-primary="" onClick={() => go(size * size)}>
          {t("Draw frame")}
        </button>
      </div>
      <div
        data-pixel-map=""
        onKeyDown={(event) => {
          const offset = (
            { ArrowDown: size, ArrowUp: -size, ArrowRight: 1, ArrowLeft: -1 } as Record<
              string,
              number
            >
          )[event.key];
          if (!offset) return;
          event.preventDefault();
          event.stopPropagation();
          const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
          const next = buttons.indexOf(event.target as HTMLButtonElement) + offset;
          buttons[next]?.focus();
        }}
        style={{ "--pixel-count": size } as CSSProperties}
      >
        {Array.from({ length: size * size }, (_, i) => (
          <button
            key={i}
            type="button"
            tabIndex={i === (y ?? 0) * size + (x ?? 0) ? 0 : -1}
            title={t("Pixel {x}, {y}", { x: i % size, y: Math.floor(i / size) })}
            aria-current={x === i % size && y === Math.floor(i / size) ? "step" : undefined}
            style={
              {
                "--pixel-ink": state?.fbWritten?.[i] ? RGB[Number(state.fb?.[i]) & 7] : undefined,
              } as CSSProperties
            }
            onClick={() => {
              pause();
              for (let k = 0; k < size * size; k++) {
                if (read("x") === i % size && read("y") === Math.floor(i / size)) break;
                stepClock();
              }
            }}
          />
        ))}
      </div>
      <ColourGatePicker project={project} size={size} />
      <div data-controls="">
        <button type="button" onClick={() => go(1)}>
          {t("Next pixel")} <I.step size={14} />
        </button>
        <button type="button" onClick={() => go(size)}>
          {t("Next row")}
        </button>
      </div>
      <h3>{t("Trace screen inputs")}</h3>
      {(
        [
          ["x", "Column", x],
          ["y", "Row", y],
          ["c", "Colour", color === null ? "?" : color.toString(2).padStart(3, "0")],
        ] as const
      ).map(([pin, name, value]) => (
        <button key={pin} type="button" data-link="" onClick={() => driver(pin)}>
          {t(name)} <b>{value ?? "?"}</b>
          <I.chevron size={14} />
        </button>
      ))}
    </>
  );
}
