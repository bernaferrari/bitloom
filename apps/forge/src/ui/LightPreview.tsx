import type { Locale } from "../i18n";
import { machineText } from "./machineText";

export const lightTip = {
  en: "Press A to flip the switch. Watch the light at Y.",
  pt: "Aperte A para mudar o interruptor. Observe a luz em Y.",
  fr: "Appuie sur A pour basculer l’interrupteur. Regarde la lumière en Y.",
  hi: "स्विच बदलने के लिए A दबाओ। Y की बत्ती देखो।",
  "zh-CN": "按 A 切换开关，观察 Y 的灯。",
  "zh-TW": "按 A 切換開關，觀察 Y 的燈。",
};

export function LightPreview({
  locale,
  input,
  invert,
}: {
  locale: Locale;
  input: number;
  invert: boolean;
}) {
  const output = invert ? 1 - input : input;
  const on = "var(--lamp-on)",
    off = "var(--lamp-off)";
  return (
    <div data-light-preview="" role="status">
      <small>{invert ? "NOT" : machineText(locale).power}</small>
      <svg viewBox="0 0 168 64" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
        <path d="M42 30H79" stroke={input ? on : off} strokeWidth="3" />
        <path d="M79 30H129" stroke={output ? on : off} strokeWidth="3" />
        <rect
          x="6"
          y="18"
          width="40"
          height="24"
          rx="12"
          fill="var(--lamp-switch)"
          stroke={input ? on : off}
          strokeWidth="2"
        />
        <circle cx={input ? 34 : 18} cy="30" r="8" fill={input ? on : off} />
        {invert && (
          <g stroke="var(--lamp-outline)" fill="var(--lamp-gate)" strokeWidth="2.5">
            <path d="M66 14L94 30L66 46Z" />
            <circle cx="99" cy="30" r="5" />
          </g>
        )}
        {output === 1 && (
          <g stroke="var(--lamp-rays)" strokeWidth="2.5">
            <path d="M141 3V9M120 10L125 15M157 15L162 10M158 30H165M156 44L161 49M121 49L126 44" />
          </g>
        )}
        <path
          d="M135 43V40C122 31 129 16 141 16S160 31 147 40V43Z"
          stroke={output ? "var(--lamp-edge)" : off}
          strokeWidth="2"
          fill={output ? "var(--lamp-lit)" : "var(--lamp-dark)"}
        />
        <path d="M136 48H146M139 52H143" stroke={output ? on : off} strokeWidth="3" />
      </svg>
      <div>
        <span>A={input}</span>
        <span>Y={output}</span>
      </div>
    </div>
  );
}
