import { G } from "../model/types";
import { inputPractice } from "../state/inputInteraction";
import { useStore } from "../state/store";
import { useT } from "../ui/useT";
import type { SignalCamera } from "./signalLayout";
import type { Scene } from "./scene";
import { useGuideTarget } from "./guideTargets";

/** Screen-pixel sizes of the quiet pin cue: a pulse ring on the pin to start from, a still ring where to end. */
export const PIN_CUE = { ring: 9, grab: 22 } as const;

/**
 * The first wire, guided quietly (DESIGN-SYSTEM.md, Precision: "Guidance is quiet"): a subtle pulse ring
 * on the pin to drag from and a still dashed ring on the pin to drop on. No speech bubble on the board;
 * the instruction is one line in the spec panel. Once wired, a pulsing outline on the switch says to flip
 * it. Only actual user practice retires the guide.
 */
export function WireGuide2D({ scene, camera }: { scene: Scene; camera: SignalCamera; width?: number; height?: number }) {
  const t = useT();
  const practiced = useStore(inputPractice, (state) => state.wireLitProject === scene.project.id);
  const from = scene.pinByKey.get("io_A:o");
  const to = scene.pinByKey.get("io_Y:i");
  const source = scene.partById.get("io_A");
  const connected = scene.wires.some((wire) => wire.wire.from.part === "io_A" && wire.wire.from.pin === "o" && wire.wire.to.part === "io_Y" && wire.wire.to.pin === "i");
  const help = t(connected ? "tutorial.flip" : "tutorial.connect");
  useGuideTarget(!practiced && !connected && to ? { x: to.pos.x * G, y: to.pos.y * G } : null);
  if (practiced || !from || !to || !source) return null;
  const z = camera.zoom;
  const r = PIN_CUE.ring / z;
  // Pressing anywhere in a finger-sized circle around the pin starts the wire from that pin.
  const grab = { "data-pin": from.spec.id, "data-part-of": from.part, pointerEvents: "all" as const };
  return (
    <g className="cs-wire-guide" data-wire-guide={connected ? "flip" : "connect"} pointerEvents="none" role="img" aria-label={help}>
      {connected ? (
        <rect className="cs-pin-cue-press" x={source.x0 * G - 3 / z} y={source.y0 * G - 3 / z} width={(source.x1 - source.x0) * G + 6 / z} height={(source.y1 - source.y0) * G + 6 / z} rx={5 / z} vectorEffect="non-scaling-stroke" />
      ) : (
        <>
          <circle className="cs-pin-cue-target" cx={to.pos.x * G} cy={to.pos.y * G} r={r} vectorEffect="non-scaling-stroke" />
          <circle className="cs-pin-cue-ring" cx={from.pos.x * G} cy={from.pos.y * G} r={r} vectorEffect="non-scaling-stroke" />
          <circle className="cs-guide-hit cs-guide-grab" cx={from.pos.x * G} cy={from.pos.y * G} r={PIN_CUE.grab / z} {...grab} />
        </>
      )}
    </g>
  );
}
