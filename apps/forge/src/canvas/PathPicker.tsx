import { headline, type PipelineFrame } from "../game/pipelineSignals";
import { useState } from "react";
import { instruction, registerName, type sampleMips } from "../game/mips";
import { PipelineView } from "../ui/PipelineView";
import { editor } from "../state/editor";
import { followRegister } from "./pathFocus";
import type { SignalPath } from "../game/mipsPaths";
import "./pathPicker.css";

type Frame = ReturnType<typeof sampleMips>;
function InstructionCaption({ frame, caption }: { frame: Frame; caption: string }) {
  const [hover, setHover] = useState<string | null>(null);
  if (frame.ir === null) return <p>{caption}</p>;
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
        aria-label={"Trace " + name + (port === "write" ? " write" : " on port " + port)}
        onMouseEnter={() => setHover(port)}
        onMouseLeave={() => setHover(null)}
        onFocus={() => setHover(port)}
        onBlur={() => setHover(null)}
        onClick={() => followRegister(port, register)}
      >
        {name}
      </button>
    );
  });
  return (
    <>
      <code>
        <b>{ins.mnemonic}</b> {args}
      </code>
      <p>{description}</p>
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
}: {
  paths: SignalPath[];
  hardware?: PipelineFrame;
  outputs?: import("../model/library").ChipPin[];
  current?: SignalPath;
  effect?: string;
  frame?: Frame;
  onChange: (id: string) => void;
}) {
  const [pipeline, setPipeline] = useState(false);
  return (
    <>
      {pipeline && <PipelineView close={() => setPipeline(false)} />}
      <div
        data-path-picker=""
        data-overview={frame || hardware ? "" : undefined}
        data-hardware={hardware ? "" : undefined}
      >
        <div role="group" aria-label="Follow a signal">
          {outputs ? (
            <select
              aria-label="Trace output"
              value={current?.id ?? "all"}
              onChange={(e) => onChange(e.target.value)}
            >
              <option value="all">Trace output…</option>
              {outputs.map((p) => (
                <option key={p.partId} value={"pin/" + p.partId}>
                  {p.label} · {p.width} bit
                </option>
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
                {path.title}
              </button>
            ))
          )}
          <button type="button" aria-pressed={!current} onClick={() => onChange("all")}>
            All wires
          </button>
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
              </svg>
              Pipeline
            </button>
          )}
        </div>
        {current && (
          <div data-path-caption="">
            {frame ? (
              <InstructionCaption frame={frame} caption={current.caption} />
            ) : (
              <>
                {hardware && (
                  <strong>
                    {current.id === "flow"
                      ? headline(hardware)[0]
                      : current.id === "control"
                        ? "Pipeline control"
                        : "Operand forwarding"}
                  </strong>
                )}
                <p>{current.caption}</p>
              </>
            )}
          </div>
        )}
        {current && effect && <output>{effect}</output>}
      </div>
    </>
  );
}
