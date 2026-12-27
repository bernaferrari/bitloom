import { useLabText } from "../ui/labText";
import { seekPipeline } from "../ui/PipelineLab";
import { usePipelineTrace } from "../ui/pipelineSelection";
import { clockCycles } from "../state/editor";
import { useStore } from "../state/store";
import { rvLine } from "../game/rvProgram";
import { headline, type PipelineFrame } from "../game/pipelineSignals";
import { useState } from "react";
import { instruction, registerName, type sampleMips } from "../game/mips";
import { PipelineView } from "../ui/PipelineView";
import { editor } from "../state/editor";
import { followRegister } from "./pathFocus";
import type { SignalPath } from "../game/mipsPaths";
import "./pathPicker.css";

function ClockLevels({ clocks }: { clocks: NonNullable<SignalPath["clocks"]> }) {
  const { say, data } = useLabText();
  return (
    <div data-clock-levels="">
      {(["cpu", "gpu"] as const).map((key) => {
        const samples = clocks[key];
        const label = key.toUpperCase() + " clock";
        const level = samples[samples.length - 1] ? "High" : "Low";
        const offset = 144 - 16 * samples.length;
        const trace = Array.from(
          samples,
          (value, i) =>
            (i ? "V" : "M" + offset + " ") + (value ? 3 : 15) + "H" + (offset + (i + 1) * 16),
        ).join("");
        return (
          <div key={key}>
            <span>{data(label)}</span>
            <svg
              width="144"
              height="18"
              viewBox="0 0 144 18"
              role="img"
              aria-label={say("{label} samples {n}", { label, n: samples.join(", ") })}
            >
              <path
                d={trace}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            <b>{level}</b>
          </div>
        );
      })}
    </div>
  );
}
type Frame = ReturnType<typeof sampleMips>;
function InstructionCaption({ frame, caption }: { frame: Frame; caption: string }) {
  const { say, data } = useLabText();
  const [hover, setHover] = useState<string | null>(null);
  if (frame.ir === null) return <p>{data(caption)}</p>;
  const ins = instruction(frame.ir);
  let description = caption;
  const args = ins.operands.map((operand) => {
    if (typeof operand === "string") return operand;
    const { port, register } = operand;
    const name = registerName(register);
    if (port === "write" && !register) return name;
    const value = (port === "A" ? frame.a : port === "B" ? frame.b : frame.wd) ?? "X";
    const label =
      port === "write"
        ? "Write " + value + " to " + name
        : "Read " + value + " from " + name + " on port " + port;
    if (hover === port) description = label + ".";
    return (
      <button
        key={port}
        type="button"
        data-operand={port}
        aria-label={say("Trace {name}{n}", { name, n: (port === "write" ? " " + say("write") : " " + say("on port {n}", { n: port })) })}
        onMouseEnter={() => setHover(port)}
        onMouseLeave={() => setHover(null)}
        onFocus={() => setHover(port)}
        onBlur={() => setHover(null)}
        onClick={() => followRegister(port, register)}
      >
        {data(name)}
      </button>
    );
  });
  return (
    <>
      <code>
        <b>{ins.mnemonic}</b> {args}
      </code>
      <p>{data(description)}</p>
    </>
  );
}

function InstructionHeadline({ frame }: { frame: PipelineFrame }) {
  const { say, data } = useLabText();
  const project = useStore(editor, (s) => s.project);
  const { live, execution, route, cycles, paths, view } = usePipelineTrace(project);
  const t = clockCycles();
  const { error, diagnosis } = live ?? {};
  let [title, detail] = headline(frame);
  if (t === error?.cycle) {
    title = error.stage === frame.layout.ex + 2 ? "Wrong register value" : "First difference";
    detail = error.observed + " · Expected " + error.expected;
  } else if (t === diagnosis?.cycle) {
    title = "Wrong input to Execute";
    detail =
      "x" +
      diagnosis.reg +
      " supplied " +
      (diagnosis.found ?? "X") +
      ". " +
      (diagnosis.producer ? diagnosis.producer + " had " : "Expected ") +
      diagnosis.needed +
      ".";
  } else if (execution && route?.some((v) => v.cycle === t && v.state === "advance")) {
    title = rvLine(execution.word);
    const result = execution.result;
    detail =
      "PC " +
      execution.pc +
      " · Pass " +
      execution.pass +
      (execution.cycle === t && execution.expression
        ? " · " + execution.expression
        : result?.cycle === t
          ? " · " + result.label + " ← " + (result.value ?? "X")
          : "");
  }
  return (
    <>
      <strong>{data(title)}</strong>
      <p>{data(detail)}</p>
      {diagnosis && t === error?.cycle && diagnosis.cycle !== t && (
        <button
          type="button"
          data-jump-cause=""
          onClick={() => {
            const path = cycles[diagnosis.cycle]?.[diagnosis.stage];
            if (path) view.set({ selected: paths.indexOf(path), timing: true });
            seekPipeline(diagnosis.cycle);
          }}
        >{say("Trace x{reg} to cycle {cycle} →", { reg: diagnosis.reg, cycle: diagnosis.cycle })}</button>
      )}
    </>
  );
}

export function PathPicker({
  paths,
  hardware,
  outputs,
  current,
  effect,
  frame,
  onChange,
  fitPath,
}: {
  fitPath?: () => void;
  paths: SignalPath[];
  hardware?: PipelineFrame;
  outputs?: import("../model/library").ChipPin[];
  current?: SignalPath;
  effect?: string;
  frame?: Frame;
  onChange: (id: string) => void;
}) {
  const { say, data } = useLabText();
  const instruction = paths.find((p) => p.id === "instruction");
  const [pipeline, setPipeline] = useState(false);
  if (!instruction && current?.readings && /^(input|task)\//.test(current.id))
    return (
      <div data-path-picker="" data-datapath="">
        <div role="group" aria-label={say("Follow a signal")}>
          <button type="button" onClick={() => onChange("overview")}>{say("Back to overview")}</button>
          {fitPath && (
            <button type="button" onClick={fitPath}>{say("Fit path")}</button>
          )}
        </div>
        <div data-instruction-result="">
          <strong>{data(current.title)}</strong>
          {current.clocks ? (
            <ClockLevels clocks={current.clocks} />
          ) : ((current.description || current.caption) && (
              <p>{data(current.description) || data(current.caption)}</p>
            ))}
        </div>
      </div>
    );
  return (
    <>
      {pipeline && <PipelineView close={() => setPipeline(false)} />}
      <div
        data-path-picker=""
        data-datapath={instruction ? "" : undefined}
        data-overview={frame || hardware ? "" : undefined}
        data-hardware={hardware ? "" : undefined}
      >
        <div role="group" aria-label={say("Follow a signal")}>
          {instruction ? (
            <>
              <button
                type="button"
                aria-pressed={current === instruction}
                onClick={() => onChange(instruction.id)}
              >{say("This instruction")}</button>
              <select
                aria-label={say("Trace a signal")}
                data-active={current && current !== instruction ? "" : undefined}
                value={current && current !== instruction ? current.id : ""}
                onChange={(e) => onChange(e.currentTarget.value)}
              >
                <option value="" disabled>{say("Trace a signal")}</option>
                {paths
                  .filter((p) => p !== instruction)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {data(p.title)}
                    </option>
                  ))}
              </select>
            </>
          ) : outputs ? (
            <select
              aria-label={say("Trace output")}
              value={current?.id ?? "all"}
              onChange={(e) => onChange(e.target.value)}
            >
              <option value="all">{say("Trace output…")}</option>
              {outputs.map((p) => (
                <option key={p.partId} value={"pin/" + p.partId}>{say("{label} · {width} bit", { label: p.label, width: p.width })}</option>
              ))}
            </select>
          ) : (
            paths.map((path) => (
              <button
                type="button"
                key={path.id}
                aria-pressed={current === path}
                onClick={() => onChange(path.id)}
              >
                {data(path.title)}
              </button>
            ))
          )}
          <button type="button" aria-pressed={!current} onClick={() => onChange("all")}>{say("All wires")}</button>
          {fitPath && current?.readings && (
            <button
              type="button"
              data-fit-path=""
              onClick={fitPath}
              title={say("Frame just the visible components and wires")}
            >{say("Fit path")}</button>
          )}
          {frame && (
            <button
              type="button"
              data-pipeline-open=""
              aria-haspopup="dialog"
              onClick={() => {
                editor.set({ running: false, slowmo: false });
                setPipeline(true);
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <path d="M1 4H8M4.5 8h7M8 12h7" />
              </svg>{say("Pipeline")}</button>
          )}
        </div>
        {current && (
          <div data-path-caption="">
            {current.description ? (
              <div data-instruction-result="">
                <strong>{data(current.caption)}</strong>
                <p>{data(current.description)}</p>
              </div>
            ) : hardware?.native && current.id === "flow" ? (
              <InstructionHeadline frame={hardware} />
            ) : frame ? (
              <InstructionCaption frame={frame} caption={current.caption} />
            ) : (
              <>
                {hardware && (
                  <strong>
                    {current.id === "flow" ? headline(hardware)[0] : current.id === "control" ? say("Pipeline control") : say("Operand forwarding")}
                  </strong>
                )}
                <p>{data(current.caption)}</p>
              </>
            )}
          </div>
        )}
        {current && effect && <output>{data(effect)}</output>}
      </div>
    </>
  );
}
