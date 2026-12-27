import { useCableControls } from "../canvas/CableView";
import { hasBoardDevices } from "../game/pixelComputer";
import { keepMachineDrafts } from "./machineDrafts";
import { registerName } from "../game/mips";
import { useMemo, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { showDatapath, useDatapathChoice } from "../canvas/pathFocus";
import { measurePipeline } from "../game/architecture";
import { changeDepth, depths, setFlush, stageLayout } from "../game/depth";
import { busOptions, changeBus } from "../game/duo";
import { duoTrace } from "../game/duoTrace";
import { sides } from "../game/duoPrograms";
import {
  counterSettings,
  editCounter,
  maskEdit,
  prefixSize,
  resizeSum,
  startInput,
  type Machine,
} from "../game/machineWorkbench";
import { connections, pinKey, pinTitle } from "../game/mipsWorkbench";
import { hardwareTrace } from "../game/pipelineSignals";
import { assembleShader, readRom, shaderLine, hasWaveform, writeRom } from "../game/pixelProgram";
import { frames, renderFrame, replayTo } from "../game/pixelTrace";
import type { Project } from "../model/types";
import { RGB } from "../render/PartBody";
import { clockCycles, commit, editor, engine, requestFit, toast } from "../state/editor";
import { useStore } from "../state/store";
import { InputEditor } from "./DatapathExplorer";
import { seekTransfer } from "./DuoLab";
import { I } from "./icons";
import { seekPipeline } from "./PipelineLab";
import { pickPixel, viewOf } from "./PixelComputer";
import { useLabText } from "./labText";
import "./machineExplorer.css";

function explore(id: string) {
  showDatapath(id);
  if (editor.get().view === "2d") requestFit();
}
function check(kind: Machine, live: Project, previous: Project) {
  if (previous === live) return;
  keepMachineDrafts(previous, live);
  if (kind === "pipeline") {
    const { escaped, error, actual } = measurePipeline(live);
    const wait = hardwareTrace(live).findIndex((f) => f.hold);
    seekPipeline(escaped?.cycle ?? error?.cycle ?? (wait >= 0 ? wait : Math.min(actual.cycles, 4)));
    if (
      stageLayout(previous.circuits[previous.main]!).ids.length !==
      stageLayout(live.circuits[live.main]!).ids.length
    )
      requestFit();
  } else if (kind === "gpu") {
    const pixel = viewOf(previous).get().pixel;
    if (!frames.has(live)) renderFrame(live, engine);
    pickPixel(live, pixel);
  }
}
type Edit = (change: () => Project) => void;
type Props = { p: Project; edit: Edit; editing: boolean };
export function MachineExplorer({ kind, compact = false }: { kind: Machine; compact?: boolean }) {
  const { t } = useLabText();
  const p = useStore(editor, (s) => s.project);
  const focus = useDatapathChoice();
  const cables = useCableControls(p);
  const inputs = useMemo(() => connections(p), [p]);
  const changes = inputs.filter((row) => row.changed);
  const changed = changes.find((row) => !row.current) ?? changes[0];
  const active = focus.startsWith("input/")
    ? inputs.find((row) => pinKey(row.expected.to) === focus.slice(6))
    : undefined;
  const target = changed ? pinKey(changed.expected.to) : startInput[kind];
  const edit: Edit = (change) => {
    if (editor.get().project !== p || editor.get().active !== p.main) return;
    try {
      const next = change();
      if (next === p) return;
      showDatapath("overview");
      commit(() => next);
      check(kind, editor.get().project, p);
    } catch (e) {
      toast(e instanceof Error ? e.message : t("Check the circuit."));
    }
  };
  const Detail = kind === "pipeline" ? Pipeline : kind === "duo" ? Duo : Pixels;
  return (
    <div data-cpu-map="" data-machine-explorer={kind} className="scroll">
      {active && (
        <>
          <button type="button" onClick={() => explore("overview")}>
            ← {t("Done editing")}
          </button>
          <InputEditor
            key={pinKey(active.expected.to)}
            project={p}
            inputs={inputs}
            active={active}
            onEdit={(live) => check(kind, live, p)}
          />
        </>
      )}
      {!active && changed && (
        <div data-lab-issue="">
          <b>{t(changed.current ? "Source changed" : "Disconnected")}</b>
          <p>{pinTitle(p, changed.expected.to)}</p>
          <button type="button" data-lab-primary="" onClick={() => explore("input/" + target)}>
            {t("Inspect connection")}
          </button>
        </div>
      )}
      {compact && focus.startsWith("task/") && (
        <button type="button" onClick={() => explore("overview")}>
          ← {t("Back to overview")}
        </button>
      )}
      <Detail p={p} edit={edit} editing={!!active} />
      {!active && (
        <div data-lab-block="">
          {kind === "gpu" && !focus.startsWith("task/") && (
            <button type="button" onClick={() => cables.toggle()}>
              <I.route size={16} />
              {t(cables.all || cables.open.size ? "Bundle wires" : "Show all wires")}
            </button>
          )}
          <button type="button" onClick={() => explore("input/" + target)}>
            <I.route size={16} />
            {t("Edit connections")}
          </button>
        </div>
      )}
    </div>
  );
}
function Outcome({
  title,
  failed,
  children,
}: {
  title: string;
  failed: boolean;
  children: ReactNode;
}) {
  const { data } = useLabText();
  return (
    <div data-lab-result="" data-problem={failed} aria-live="polite">
      <h2>{data(title)}</h2>
      <p>{children}</p>
    </div>
  );
}
function NumberChoice({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (n: number) => void;
}) {
  const { data } = useLabText();
  return (
    <div data-lab-field="">
      <span>{data(label)}</span>
      <select aria-label={data(label)} value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {Array.from({ length: max }, (_, i) => (
          <option key={i} value={i + 1}>
            {i + 1}
          </option>
        ))}
      </select>
    </div>
  );
}
function writeLabel(text: string) {
  return text.replace(/^\$(\d+)/, (_, n) => registerName(Number(n))).replaceAll("null", "unknown");
}
function Pipeline({ p, edit, editing }: Props) {
  const { t, rich, data } = useLabText();
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const { actual, error, escaped, complete, reference } = measurePipeline(p);
  const n = prefixSize(p),
    depth = stageLayout(p.circuits[p.main]!).ids.length;
  const flush = p.circuits.instructionBuffer?.parts.find(
    (part) => part.id === "flush" && part.kind === "const",
  );
  const broken = depth > 5 && flush?.props.value === 0;
  const wait = hardwareTrace(p).findIndex((f) => f.hold);
  const store = actual.stores.at(-1);
  const write = n
    ? actual.writes.filter((w) => w.text.startsWith("$11 ")).at(-1)
    : actual.writes.at(-1);
  const atWait = clockCycles() === wait;
  const atBranch = escaped && clockCycles() === escaped.cycle;
  const title = error
    ? t("Wrong write · cycle {n}", { n: error.cycle })
    : !complete
      ? t("Run incomplete")
      : n
        ? t("Sum of 1 to {n}", { n })
        : t("Pipeline checked");
  const delta = actual.cycles - reference.cycles;
  return (
    <>
      <Outcome title={data(title)} failed={!!error || !complete}>
        {error ? (
          <>
            {escaped && (
              <>
                {t("The branch at cycle {n} should have skipped the instruction at byte {pc}.", {
                  n: escaped.cycle,
                  pc: escaped.pc,
                })}{" "}
              </>
            )}
            {rich("Saw {actual} instead of {expected}.", {
              actual: <b>{writeLabel(error.actual)}</b>,
              expected: <b>{writeLabel(error.expected)}</b>,
            })}
            {n && complete && store && store.text === reference.stores.at(-1)?.text && (
              <> {t("The final sum is still correct.")}</>
            )}
          </>
        ) : !complete ? (
          t("The run did not finish cleanly. Check the clock and data connections.")
        ) : (
          <>
            {n && store && (
              <>
                <b>{t("Final {value}", { value: store.text })}</b>
                <br />
              </>
            )}
            {t("{n} cycles", { n: actual.cycles })} ·{" "}
            {delta
              ? t(delta > 0 ? "{n} more than 5 stages" : "{n} fewer than 5 stages", {
                  n: Math.abs(delta),
                })
              : t("all writes match")}
            {delta ? (
              <>
                <br />
                {t("All writes match.")}
              </>
            ) : null}
          </>
        )}
      </Outcome>
      {!editing && (
        <>
          {escaped && (
            <button
              type="button"
              onClick={() => {
                explore("overview");
                seekPipeline(atBranch && error ? error.cycle : escaped.cycle);
              }}
            >
              {t(atBranch ? "See the wrong write" : "See the branch")}
            </button>
          )}
          {broken && (
            <button type="button" data-lab-primary="" onClick={() => edit(() => setFlush(p, true))}>
              {t("Restore branch clearing")}
            </button>
          )}
          {!error && !broken && wait >= 0 && (
            <>
              <p>
                {t(
                  n
                    ? "The add waits one cycle for a number from memory."
                    : "A load pauses the next instruction for one cycle.",
                )}
              </p>
              <button
                type="button"
                data-lab-primary=""
                onClick={() => {
                  explore("overview");
                  seekPipeline(atWait ? wait + 1 : wait);
                }}
              >
                {atWait ? t("Advance past the wait") : t("See the wait · cycle {n}", { n: wait })}
              </button>
            </>
          )}
          <div data-lab-block="">
            {n && (
              <NumberChoice
                label={t("Numbers to add")}
                value={n}
                max={12}
                onChange={(v) => edit(() => resizeSum(p, v))}
              />
            )}
            <b>{t("Pipeline stages")}</b>
            <div data-stage-choices="">
              {depths.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-label={t("{n} stages", { n: d })}
                  aria-pressed={depth === d}
                  onClick={() => edit(() => changeDepth(p, d))}
                >
                  {d}
                </button>
              ))}
            </div>
            {!broken && (depth === 5 || flush) && (
              <>
                <p>
                  {t(
                    depth === 5
                      ? "Add a sixth stage and let it keep instructions that a branch should discard."
                      : "What if a branch leaves instructions in the extra stages?",
                  )}
                </p>
                <button
                  type="button"
                  data-lab-action=""
                  onClick={() => edit(() => setFlush(depth === 5 ? changeDepth(p, 6) : p, false))}
                >
                  {t(depth === 5 ? "Try 6 stages without clearing" : "Disable branch clearing")}
                </button>
              </>
            )}
          </div>
          {write && (
            <button
              type="button"
              onClick={() => {
                seekPipeline(write.cycle);
                explore("task/result");
              }}
            >
              <I.route size={16} />
              {t(n ? "Follow sum to $t3" : "Follow a register write")}
            </button>
          )}
        </>
      )}
    </>
  );
}
function Duo({ p, edit, editing }: Props) {
  const { t } = useLabText();
  const trace = duoTrace(p),
    settings = counterSettings(trace.source);
  const target = settings ? settings.A + settings.B : trace.lesson?.target;
  const failed =
    !!trace.fault ||
    !trace.complete ||
    !!trace.issue ||
    (target !== undefined && trace.result !== target);
  const stale = trace.events.some((e) => e.stale);
  const readB = trace.events.find((e) => e.side === "B" && e.address === 0 && !e.store);
  const writer = trace.issue?.event,
    prior = writer?.previous;
  const explanation =
    settings && writer?.source && prior && !stale
      ? t("{side} read {seen} before {other} wrote {value}. {side} then overwrote {other}’s work.", {
          side: writer.side,
          seen: writer.source.value,
          other: prior.side,
          value: prior.value,
        })
      : settings && readB && settings.ordered && !trace.issue
        ? t("B waited for A’s {seen}, then added {n}.", { seen: readB.value, n: settings.B })
        : (trace.issue?.detail ?? t("Both cores finished."));
  return (
    <>
      <Outcome
        title={settings ? t("Shared counter") : (trace.lesson?.name ?? t("Shared memory"))}
        failed={failed}
      >
        {trace.fault ||
          (!trace.complete ? (
            t("The cores did not finish.")
          ) : (
            <>
              <b>{t("Final value {n}", { n: trace.result ?? "?" })}</b>
              {target !== undefined && <> · {t("expected {n}", { n: target })}</>}
              <br />
              {explanation}
            </>
          ))}
      </Outcome>
      {!editing && (
        <>
          {stale && !busOptions(p).coherent ? (
            <button
              type="button"
              data-lab-primary=""
              onClick={() => edit(() => changeBus(p, { coherent: true }))}
            >
              {t("Invalidate stale copies")}
            </button>
          ) : (
            settings && (
              <button
                type="button"
                data-lab-primary=""
                onClick={() =>
                  edit(() => editCounter(p, { ...settings, ordered: !settings.ordered }))
                }
              >
                {t(settings.ordered ? "Let both run together" : "Make B wait for A")}
              </button>
            )
          )}
          {settings && (
            <div data-lab-block="">
              <b>{t("Change each addition")}</b>
              {sides.map((s) => (
                <NumberChoice
                  key={s}
                  label={t("Core {side} adds", { side: s })}
                  value={settings[s]}
                  max={9}
                  onChange={(n) => edit(() => editCounter(p, { ...settings, [s]: n }))}
                />
              ))}
            </div>
          )}
          <div data-lab-block="">
            <b>{t("Follow a write")}</b>
            {sides.map((s) => {
              const e =
                trace.events.find(
                  (e) => e.side === s && e.store && e.address === (trace.lesson?.address ?? 0),
                ) ?? trace.events.find((e) => e.side === s && e.store);
              return (
                e && (
                  <button
                    type="button"
                    key={s}
                    onClick={() => {
                      seekTransfer(e.cycle, e);
                      explore("task/" + s);
                    }}
                  >
                    <I.route size={16} />
                    {t("Core {side} wrote {value}", { side: s, value: e.value })}{" "}
                    <small>{t("Cycle {n}", { n: e.cycle })}</small>
                  </button>
                )
              );
            })}
            {readB && settings && (
              <button
                type="button"
                onClick={() => {
                  explore("overview");
                  seekTransfer(readB.cycle, readB);
                }}
              >
                {t("See what B read")} <small>{t("Cycle {n}", { n: readB.cycle })}</small>
              </button>
            )}
          </div>
        </>
      )}
    </>
  );
}
function Pixels({ p, edit, editing }: Props) {
  const { t } = useLabText();
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const index = useStore(viewOf(p), (s) => s.pixel);
  const frame = frames.get(p),
    px = frame?.pixels[index];
  const mask = useMemo(() => px && maskEdit(p, px), [p, px]);
  const program = readRom(p, "sequencer", "shader").map(shaderLine);
  const diff = frame?.differences.length ?? 0;
  return (
    <>
      <Outcome
        title={
          !frame
            ? t("GPU output")
            : frame.fault
              ? t("Frame incomplete")
              : diff
                ? diff === 1
                  ? t("1 pixel differs")
                  : t("{n} pixels differ", { n: diff })
                : t("All 256 pixels match")
        }
        failed={!!diff || !!frame?.fault}
      >
        {frame?.fault ||
          (px ? (
            <>
              <b>
                {t("Pixel ({x}, {y})", { x: px.x, y: px.y })}
              </b>
              <br />
              {mask?.wrong
                ? mask.visible
                  ? t("The CPU enabled this pixel in the row mask.")
                  : hasWaveform(p)
                    ? t("The CPU cleared bit {x} in row {y}, leaving a gap in the waveform.", {
                        x: px.x,
                        y: px.y,
                      })
                    : t("The CPU hid this pixel in the row mask.")
                : px.value !== px.expected
                  ? t("The displayed colour differs from the shader prediction.")
                  : mask && !mask.visible
                    ? t("The row mask blocks this pixel.")
                    : t("The GPU sends this colour to the display.")}
            </>
          ) : (
            t("Render the frame to check the display.")
          ))}
      </Outcome>
      {!editing && (
        <>
          {!frame && (
            <button type="button" data-lab-primary="" onClick={() => renderFrame(p, engine)}>
              {t("Render frame")}
            </button>
          )}
          {px && (
            <div data-lab-swatches="">
              {(
                [
                  ["Display", px.value],
                  ["Expected", px.expected],
                ] as const
              ).map(([name, value]) => (
                <span key={name}>
                  <i style={{ "--pixel-colour": RGB[Number(value)] } as CSSProperties} />
                  {t(name)}
                </span>
              ))}
            </div>
          )}
          {mask && (
            <button type="button" data-lab-primary="" onClick={() => edit(mask.toggle)}>
              {t(mask.wrong ? "Restore pixel" : mask.visible ? "Hide pixel" : "Show pixel")}
            </button>
          )}
          {frame && diff > 0 && !frame.differences.includes(index) && (
            <button type="button" onClick={() => pickPixel(p, frame.differences[0]!)}>
              {t("Find changed pixel")}
            </button>
          )}
          <p>{t("Pick a pixel on the display to inspect its colour and visibility.")}</p>
          {program.length === 4 && (
            <div data-lab-block="">
              <b>{t("Colour program")}</b>
              <p>{t("Each lane runs these four steps. X is the column and Y is the row.")}</p>
              {program.map((line, i) => {
                const [op, arg] = line.split(" ");
                function update(step: string) {
                  edit(() =>
                    writeRom(
                      p,
                      "sequencer",
                      "shader",
                      assembleShader(program.map((s, j) => (j === i ? step : s)).join("\n")),
                    ),
                  );
                }
                return (
                  <div data-shader-step="" key={i}>
                    <span>{i + 1}</span>
                    <select
                      aria-label={t("Operation {n}", { n: i + 1 })}
                      value={op}
                      onChange={(e) => update(e.target.value + " " + arg)}
                    >
                      {["mov", "add", "xor", "and"].map((o, j) => (
                        <option key={o} value={o}>
                          {[t("Set"), t("Add"), "XOR", "AND"][j]}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label={t("Operand {n}", { n: i + 1 })}
                      value={arg}
                      onChange={(e) => update(op + " " + e.target.value)}
                    >
                      {["x", "y", 0, 1, 2, 3, 4, 5, 6, 7].map((v) => (
                        <option key={v} value={v}>
                          {String(v).toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          )}
          {px?.row.store && hasBoardDevices(p) && (
            <button
              type="button"
              onClick={() => {
                explore("task/upload");
                replayTo(engine, Math.max(0, px.row.store!.tick - 1), frame);
              }}
            >
              <I.route size={16} />
              {t("Follow row {n} to RAM", { n: px.y })}
            </button>
          )}
          {px && (
            <button
              type="button"
              onClick={() => {
                explore("task/pixel");
                replayTo(engine, Math.max(0, px.tick - 1), frame);
              }}
            >
              <I.route size={16} />
              {t("Follow pixel to display")}
            </button>
          )}
          {hasBoardDevices(p) && (
            <button type="button" onClick={() => explore("task/clocks")}>
              <I.route size={16} />
              {t("Trace both clocks")}
            </button>
          )}
        </>
      )}
    </>
  );
}
