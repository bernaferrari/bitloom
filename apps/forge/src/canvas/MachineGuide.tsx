import { wiringGuide } from "../state/machineLesson";
import { tx } from "../i18n";
import { G } from "../model/types";
import { editor } from "../state/editor";
import { inputPractice } from "../state/inputInteraction";
import { useStore } from "../state/store";
import { useT } from "../ui/useT";
import { GuidePill, guidePillWidth } from "./GuidePill";
import { placeAt } from "./place";
import type { Scene } from "./scene";
import type { SignalCamera } from "./signalLayout";

const again = {
  en: "Drag from A again",
  pt: "Arraste de A de novo",
  hi: "A से फिर खींचें",
  fr: "Repars de A",
  "zh-TW": "再次從 A 拖曳",
  "zh-CN": "再次从 A 拖动",
};
const output = {
  en: "Drag NAND’s output to Y",
  pt: "Arraste a saída de NAND até Y",
  hi: "NAND का आउटपुट Y तक खींचें",
  fr: "Relie la sortie de NAND à Y",
  "zh-TW": "將 NAND 的輸出拖到 Y",
  "zh-CN": "将 NAND 的输出拖到 Y",
};

/** Follow the real wiring, so Undo or starting with the bottom pin works too. */
export function MachineGuide({
  scene,
  camera,
  width,
  wiring,
}: {
  scene: Scene;
  camera: SignalCamera;
  width: number;
  wiring: boolean;
}) {
  const t = useT();
  const guide = useStore(wiringGuide, (s) => s.enabled);
  const locale = useStore(editor, (state) => state.locale);
  const placing = useStore(editor, (state) => !!state.placing);
  const practiced = useStore(inputPractice, (state) => state.wireLitProject === scene.project.id);
  const a = scene.pinByKey.get("io_A:o");
  const y = scene.pinByKey.get("io_Y:i");
  const wire = scene.project.levelId === "wire";
  const gates = scene.parts.filter((info) => info.part.kind === "nand");
  if (!a || !y || gates.length > 1 || (wire && practiced)) return null;
  const z = camera.zoom;
  const gate = gates[0];
  const cx = ((a.pos.x + y.pos.x) * G) / 2;
  const cy = a.pos.y * G;
  if (!wire && !gate) {
    if (placing || wiring || scene.wires.length) return null;
    const w = Math.min(154, (y.pos.x - a.pos.x - 3) * G * z - 12);
    if (w < 90) return null;
    return (
      <g transform={`translate(${cx} ${cy}) scale(${1 / z})`}>
        <foreignObject x={-w / 2} y={-22} width={w} height={44}>
          <button
            type="button"
            data-place-nand=""
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              placeAt("nand", cx / G, cy / G);
              editor.set({ selection: [] });
            }}
          >
            + {t("tutorial.placeNand")}
          </button>
        </foreignObject>
      </g>
    );
  }

  if (!wire && !guide) return null;
  const missing =
    gate?.pins.filter((pin) => pin.spec.dir === "in" && !scene.connectedIn.has(pin.key)) ?? [];
  const from = gate && missing.length === 0 ? gate.pins.find((pin) => pin.spec.dir === "out") : a;
  const to = missing[0] ?? y;
  const flip = wire && scene.connectedIn.has(y.key);
  if (!from || (!flip && scene.connectedIn.has(to.key))) return null;
  const text = wire
    ? t(flip ? "tutorial.flipShort" : "tutorial.connectShort")
    : missing.length === 2
      ? t("tutorial.nandInputs")
      : tx(missing.length ? again : output, locale);
  const w = Math.min(width - 16, guidePillWidth(text));
  const anchor = (from.pos.x - (flip ? 2 : 0)) * G;
  const px = (anchor - camera.x) * z;
  const shift = Math.max(8 + w / 2 - px, Math.min(0, width - w / 2 - 8 - px));
  const top = Math.min(from.pos.y - 1, gate?.y0 ?? Infinity) * G;
  const gap = width < 600 ? 56 : 36;
  const dx = (to.pos.x - from.pos.x) * G * z;
  const dy = (to.pos.y - from.pos.y) * G * z;
  return (
    <g data-machine-guide={flip ? "flip" : to.key} pointerEvents="none" aria-hidden="true">
      {!wiring && (
        <g transform={`translate(${anchor + shift / z} ${top - gap / z}) scale(${1 / z})`}>
          <GuidePill text={text} width={w} tailX={-shift} />
        </g>
      )}
      {!flip && (
        <g transform={`translate(${from.pos.x * G} ${from.pos.y * G}) scale(${1 / z})`}>
          {!wire && (
            <>
              <circle className="cs-pin-cue-ring" r={12} />
              <circle className="cs-pin-cue-target" cx={dx} cy={dy} r={12} />
            </>
          )}
          {!wiring && dx > 42 && (
            <g stroke="var(--accent)" strokeWidth={2} fill="none" strokeLinecap="round">
              <path
                strokeOpacity={0.45}
                strokeWidth={3}
                d={`M14 0 C${dx * 0.54} 0 ${dx * 0.46} ${dy} ${dx - 17} ${dy}`}
              />
              <path d={`M${dx - 22} ${dy - 5} l6 5 -6 5`} />
            </g>
          )}
        </g>
      )}
    </g>
  );
}
