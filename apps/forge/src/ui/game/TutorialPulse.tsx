import { G, type Circuit, type Project } from "../../model/types";
import { placedPins } from "../../model/geometry";
import { partGeom } from "../../model/library";
import { editor } from "../../state/editor";
import { useStore } from "../../state/store";
import { useT } from "../useT";
import { useGuideTarget } from "../../canvas/guideTargets";
import { GUIDE_PILL, GuidePill, guidePillWidth } from "../../canvas/GuidePill";

interface Hop {
  from: { x: number; y: number };
  to: { x: number; y: number };
}

function pinAt(project: Project, circuit: Circuit, part: string, pin: string) {
  const owner = circuit.parts.find((p) => p.id === part);
  if (!owner) return null;
  try {
    const found = placedPins(owner, project).find((p) => p.spec.id === pin);
    return found ? { x: found.pos.x * G, y: found.pos.y * G } : null;
  } catch {
    return null;
  }
}

/** The next wire of the first-gate lesson: A into both NAND inputs, then NAND out to Y. */
export function nextGateHop(project: Project): Hop | null {
  const circuit = project.circuits[project.main];
  if (!circuit) return null;
  const nand = circuit.parts.find((p) => p.kind === "nand");
  if (!nand) return null;
  const has = (fromPart: string, toPart: string, toPin: string) => circuit.wires.some((w) => w.from.part === fromPart && w.to.part === toPart && w.to.pin === toPin);
  const open = ["i0", "i1"].find((pin) => !has("io_A", nand.id, pin));
  const [fromPart, fromPin, toPart, toPin] = open ? ["io_A", "o", nand.id, open] : has(nand.id, "io_Y", "i") ? [] : [nand.id, "o", "io_Y", "i"];
  if (!fromPart || !fromPin || !toPart || !toPin) return null;
  const from = pinAt(project, circuit, fromPart, fromPin);
  const to = pinAt(project, circuit, toPart, toPin);
  return from && to ? { from, to } : null;
}

/** A pin on the current circuit, by part id and pin id. */
export interface PinRef {
  part: string;
  pin: string;
}

/** Board position (world units) of a pin; null when the part or pin is missing. */
export function pinWorld(project: Project, ref: PinRef) {
  const circuit = project.circuits[project.main];
  return circuit ? pinAt(project, circuit, ref.part, ref.pin) : null;
}

/**
 * Show, don't tell: one pulsing ring sits on the exact pin to drag from, a quiet ring marks
 * where to drop it, and nothing else is said on the board.
 */
export function PinPulse({ from, to }: { from: { x: number; y: number }; to: { x: number; y: number } }) {
  const t = useT();
  const camera = useStore(editor, (s) => s.camera);
  useGuideTarget(to);
  const sx = (x: number) => (x - camera.x) * camera.zoom;
  const sy = (y: number) => (y - camera.y) * camera.zoom;
  const a = { x: sx(from.x), y: sy(from.y) };
  const b = { x: sx(to.x), y: sy(to.y) };
  const text = t("game.dragFrom");
  return (
    <svg className="cs-tutorial-pulse" aria-hidden data-tutorial-pulse>
      <line className="cs-tutorial-pulse-path" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
      <circle className="cs-tutorial-pulse-target" cx={b.x} cy={b.y} r={GUIDE_PILL.ring} />
      <circle className="cs-tutorial-pulse-ring" cx={a.x} cy={a.y} r={GUIDE_PILL.ring} />
      <circle className="cs-tutorial-pulse-dot" cx={a.x} cy={a.y} r={GUIDE_PILL.dot} />
      <g className="cs-tutorial-pulse-label" transform={`translate(${a.x} ${a.y - GUIDE_PILL.gap})`}>
        <GuidePill text={text} width={guidePillWidth(text)} />
      </g>
    </svg>
  );
}

/** Board rectangle (world units) of a part's body, without its label; null when it is missing. */
export function partWorld(project: Project, part: string) {
  const owner = project.circuits[project.main]?.parts.find((p) => p.id === part);
  if (!owner) return null;
  const g = partGeom(owner, project);
  const turned = owner.rot % 2 === 1;
  return { x: owner.x * G, y: owner.y * G, w: (turned ? g.h : g.w) * G, h: (turned ? g.w : g.h) * G };
}

/** Same language as PinPulse for a control to press: a pulsing outline on the part, one short label above it. */
export function PressPulse({ box, label }: { box: { x: number; y: number; w: number; h: number }; label: string }) {
  const camera = useStore(editor, (s) => s.camera);
  const x = (box.x - camera.x) * camera.zoom;
  const y = (box.y - camera.y) * camera.zoom;
  const w = box.w * camera.zoom;
  const h = box.h * camera.zoom;
  return (
    <svg className="cs-tutorial-pulse" aria-hidden data-tutorial-pulse="press">
      <rect className="cs-tutorial-press" x={x - 5} y={y - 5} width={w + 10} height={h + 10} rx={10} />
      <g className="cs-tutorial-pulse-label" transform={`translate(${x + w / 2} ${y - 5 - GUIDE_PILL.tail - GUIDE_PILL.height / 2 - 3})`}>
        <GuidePill text={label} width={guidePillWidth(label)} />
      </g>
    </svg>
  );
}

/** The first-gate lesson's pulse: the next wire to draw, only while nothing else is happening. */
export function TutorialPulse() {
  const project = useStore(editor, (s) => s.project);
  const view = useStore(editor, (s) => s.view);
  const busy = useStore(editor, (s) => !!s.placing || s.active !== s.project.main);
  if (project.levelId !== "not" || project.sandbox || view !== "2d" || busy) return null;
  const hop = nextGateHop(project);
  return hop ? <PinPulse from={hop.from} to={hop.to} /> : null;
}
