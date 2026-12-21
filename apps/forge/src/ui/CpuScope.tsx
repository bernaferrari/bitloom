import type { PointerEvent } from "react";
import type { cpuDemo } from "../game/cpuDemo";
import type { Locale } from "../i18n";
import { I } from "./icons";
import "./cpuScope.css";

interface Props {
  frames: ReturnType<typeof cpuDemo>["frames"];
  index: number;
  step: (index: number) => void;
  locale: Locale;
}

const copy = {
  en: [
    "Logic analyzer",
    "OUTEN goes high on each write to OUT. Drag or use ← → to inspect a cycle.",
  ],
  pt: [
    "Analisador lógico",
    "OUTEN vale 1 quando a CPU escreve em OUT. Arraste ou use ← → para escolher um ciclo.",
  ],
  fr: [
    "Analyseur logique",
    "OUTEN passe à 1 à chaque écriture sur OUT. Glisse ou utilise ← → pour choisir un cycle.",
  ],
  hi: [
    "लॉजिक एनालाइज़र",
    "OUT पर लिखते समय OUTEN का मान 1 होता है। चक्र चुनने के लिए ग्राफ़ पर खींचो या ← → दबाओ।",
  ],
  "zh-CN": ["逻辑分析仪", "写入 OUT 时，OUTEN 为 1。在波形上拖动或按 ← → 选择周期。"],
  "zh-TW": ["邏輯分析儀", "寫入 OUT 時，OUTEN 為 1。在波形上拖曳或按 ← → 選擇週期。"],
} as const;

const signals = ["R0[7]", "R0[6]", "R0[5]", "R0[4]", "R0[3]", "R0[2]", "R0[1]", "R0[0]", "OUTEN"];

function sample(frame: Props["frames"][number], row: number) {
  return row === 8 ? Number(frame.output !== undefined) : (frame.registers[0]! >> (7 - row)) & 1;
}

// Hold each post-clock sample for one column. Vertical edges land exactly
// between cycles, even when the chart stretches to fill a narrow screen.
function trace(frames: Props["frames"], row: number) {
  return frames
    .map((frame, i) => {
      const y = row * 20 + (sample(frame, row) ? 4 : 16);
      return (i ? "V" : "M0 ") + y + "H" + (i + 1);
    })
    .join("");
}

export function CpuScope({ frames, index, step, locale }: Props) {
  const current = frames[index];
  if (!current) return null;
  const [name, help] = copy[locale];
  const recorded = frames.slice(0, index + 1);
  const count = frames.length;
  const select = (n: number) => {
    const target = Math.max(0, Math.min(count - 1, n));
    if (target !== index) step(target);
  };
  const seek = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width) select(Math.floor(((e.clientX - rect.left) / rect.width) * count));
  };
  return (
    <details data-cpu-scope="">
      <summary>
        <I.waves size={19} aria-hidden />
        {name}
        <b>PC {String(current.pc).padStart(2, "0")}</b>
        <I.chevronDown aria-hidden />
      </summary>
      <div data-scope-body="">
        <div data-scope-labels="" aria-hidden>
          <span>PC</span>
          {signals.map((label, row) => (
            <span key={label}>
              {label} <b>{sample(current, row)}</b>
            </span>
          ))}
        </div>
        <div
          data-scope-chart=""
          role="slider"
          tabIndex={0}
          aria-label={name}
          aria-valuemin={0}
          aria-valuemax={count - 1}
          aria-valuenow={index}
          aria-valuetext={`PC ${current.pc}, ${current.instruction}, R0 ${current.registers[0]}, OUTEN ${sample(current, 8)}`}
          onKeyDown={(e) => {
            const keys: Record<string, number> = {
              ArrowLeft: index - 1,
              ArrowDown: index - 1,
              ArrowRight: index + 1,
              ArrowUp: index + 1,
              Home: 0,
              End: count - 1,
              PageUp: index + 2,
              PageDown: index - 2,
            };
            if (!Object.hasOwn(keys, e.key)) return;
            e.preventDefault();
            e.stopPropagation();
            select(keys[e.key]!);
          }}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            seek(e);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) seek(e);
          }}
        >
          <div aria-hidden>
            {frames.map((f, i) => (
              <span key={i} data-cursor={i === index}>
                {f.pc}
              </span>
            ))}
          </div>
          <svg aria-hidden viewBox={`0 0 ${count} 180`} preserveAspectRatio="none">
            <rect x={index} y={0} width={1} height={180} opacity={0.1} />
            {frames.map((_, i) => (
              <path key={i} d={`M${i} 0V180`} />
            ))}
            {signals.map((label, row) => (
              <path key={label} data-trace={label} d={trace(recorded, row)} strokeWidth={1.8} />
            ))}
            <path
              d={`M${index + 0.5} 0V180`}
              data-scope-cursor=""
              strokeDasharray="3 4"
              opacity={0.75}
            />
          </svg>
        </div>
      </div>
      <small>{help}</small>
    </details>
  );
}
