import { G, type Project } from "../model/types";
import { rvDecode } from "../game/rvProgram";
import { settings } from "../game/rvHardware";
import type { PipelineFrame } from "../game/pipelineSignals";
import { usePipelineTrace } from "../ui/pipelineSelection";
import { clockCycles } from "../state/editor";

// A dependency annotation on the aligned instruction diagram. Only draw
// it while the two stages really contain the producer and its consumer.
export function ForwardingPath({
  project,
  frame,
  zoom,
}: {
  project: Project;
  frame: PipelineFrame;
  zoom: number;
}) {
  const { execution, live } = usePipelineTrace(project);
  const cycle = clockCycles();
  if (!execution || cycle !== execution.cycle || frame.blocked || frame.fault) return null;
  const ex = frame.layout.ex;
  const op = rvDecode(frame.words[ex] ?? 0);
  const reg = rvDecode(frame.words[ex + 1] ?? 0)?.rd;
  if (!op || !reg || frame.loaded == null) return null;
  const issue = live?.diagnosis;
  const blocked =
    issue?.cycle === cycle &&
    issue.producer === "Memory" &&
    issue.reg === reg &&
    !settings(project).forward;
  const active =
    (op.rs === reg && frame.forwarding.includes("A from MEM") && frame.left === frame.loaded) ||
    (op.rt === reg && frame.forwarding.includes("B from MEM") && frame.right === frame.loaded);
  if (!active && !blocked) return null;
  const sheet = project.circuits[project.main]!;
  const from = sheet.parts.find((p) => p.id === "memory");
  const to = sheet.parts.find((p) => p.id === "alu");
  if (
    !from ||
    !to ||
    from.rot ||
    to.rot ||
    from.y !== to.y ||
    from.x - to.x !== 33 ||
    sheet.parts.length !== frame.layout.ids.length
  )
    return null;
  const linked = (out: string, pin: string) =>
    sheet.wires.some(
      (w) =>
        w.from.part === "memory" && w.from.pin === out && w.to.part === "alu" && w.to.pin === pin,
    );
  if (!linked("VALUE", "MV") || !linked("DST", "MD")) return null;
  const span = (from.x - to.x) * G * zoom;
  if (span < 65) return null;
  const text = "x" + reg + (blocked ? " blocked" : " forwarded");
  return (
    <g
      data-forwarding-path={blocked ? "blocked" : "forwarded"}
      pointerEvents="none"
      transform={`translate(${to.x * G + 100} ${to.y * G + (zoom * 200 < 78 ? 245 : 237)}) scale(${1 / zoom})`}
      fill={blocked ? "color-mix(in srgb, var(--sig-err) 60%, var(--text))" : "var(--accent-2)"}
    >
      <path
        d={`M${span} 3 v12 q0 6 -6 6 H6 q-6 0 -6 -6 V4`}
        fill="none"
        stroke={blocked ? "var(--sig-err)" : "var(--accent)"}
        strokeWidth="1.7"
        strokeDasharray={blocked ? "4 3" : undefined}
      />
      <path d={blocked ? "M-6 2H6V5H-6Z" : "M0 1L5 8H-5Z"} />
      <text
        x={span / 2}
        y={38}
        fontFamily="var(--font)"
        fontWeight={550}
        fontSize="12"
        textAnchor="middle"
      >
        {text}
      </text>
    </g>
  );
}
