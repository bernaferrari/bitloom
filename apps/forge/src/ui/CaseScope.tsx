import { useEffect, useState, type PointerEvent } from "react";
import { tx, type Locale } from "../i18n";
import { I } from "./icons";
import "./caseScope.css";

const run = {
  en: "Play all rows",
  pt: "Testar linhas",
  hi: "सभी पंक्तियाँ चलाएँ",
  fr: "Lire les lignes",
  "zh-TW": "播放所有列",
  "zh-CN": "播放所有行",
};
const stop = {
  en: "Stop",
  pt: "Parar",
  hi: "रोकें",
  fr: "Arrêter",
  "zh-TW": "停止",
  "zh-CN": "停止",
};
const scrub = {
  en: "Drag to set inputs",
  pt: "Arraste para mudar as entradas",
  hi: "इनपुट बदलने के लिए खींचें",
  fr: "Glisser pour modifier les entrées",
  "zh-TW": "拖曳以設定輸入",
  "zh-CN": "拖动以设置输入",
};

type Bit = number | "X";
type Props = {
  labels: string[];
  inputs: number;
  rows: Bit[][];
  current: number;
  locale: Locale;
  choose: (index: number) => void;
};

/** Each equal-width column is one input combination, independent of propagation time. */
export function CaseScope({ labels, inputs, rows, current, locale, choose }: Props) {
  const [playing, setPlaying] = useState<number | null>(null);
  const count = rows.length;
  useEffect(() => {
    if (playing === null) return;
    if (current !== playing || playing === count - 1) {
      setPlaying(null);
      return;
    }
    const timer = window.setTimeout(() => {
      choose(playing + 1);
      setPlaying(playing + 1);
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [playing, current, count, choose]);
  const seek = (index: number) => {
    setPlaying(null);
    choose(Math.max(0, Math.min(count - 1, index)));
  };
  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    seek(Math.floor((count * (event.clientX - box.left)) / box.width));
  };
  return (
    <section data-case-scope="">
      <button
        type="button"
        onClick={() => {
          if (playing !== null) {
            setPlaying(null);
            return;
          }
          choose(0);
          setPlaying(0);
        }}
      >
        {playing === null ? <I.play size={15} /> : <I.pause size={15} />}
        {tx(playing === null ? run : stop, locale)}
        <span aria-hidden>
          {current + 1} / {count}
        </span>
      </button>
      <div
        data-traces=""
        role="slider"
        tabIndex={0}
        aria-label={tx(scrub, locale)}
        title={tx(scrub, locale)}
        aria-valuemin={1}
        aria-valuemax={count}
        aria-valuenow={current + 1}
        aria-valuetext={labels.map((name, i) => name + " " + rows[current]?.[i]).join(", ")}
        onKeyDown={(e) => {
          const options: Record<string, number> = {
            ArrowLeft: current - 1,
            ArrowDown: current - 1,
            ArrowRight: current + 1,
            ArrowUp: current + 1,
            Home: 0,
            End: count - 1,
          };
          const index = options[e.key];
          if (typeof index !== "number") return;
          e.preventDefault();
          e.stopPropagation();
          seek(index);
        }}
        onPointerDown={(e) => {
          if (e.button === 0) {
            e.currentTarget.setPointerCapture(e.pointerId);
            point(e);
          }
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e);
        }}
      >
        {labels.map((name, i) => (
          <div key={i} data-out={i >= inputs || undefined}>
            <span title={name}>{name}</span>
            <svg viewBox={`0 0 ${count * 32} 22`} preserveAspectRatio="none" aria-hidden="true">
              <rect
                x={current * 32}
                y={0}
                width={32}
                height={22}
                fill="currentColor"
                opacity=".14"
              />
              {rows.map((row, k) => {
                const bit = row[i],
                  prev = rows[k - 1]?.[i];
                const y = bit === "X" ? 11 : bit ? 5 : 17;
                return (
                  <path
                    key={k}
                    d={`M${32 * k} ${prev === undefined || prev === "X" || bit === "X" ? y : prev ? 5 : 17}V${y}h32`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    vectorEffect="non-scaling-stroke"
                    strokeDasharray={bit === "X" ? "3 3" : undefined}
                  />
                );
              })}
              {/* A zero-length round cap stays a circle while the chart stretches. */}
              <path
                d={`M${current * 32 + 16} ${rows[current]?.[i] === "X" ? 11 : rows[current]?.[i] ? 5 : 17}h.001`}
                stroke="currentColor"
                strokeWidth="7"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <b>{rows[current]?.[i]}</b>
          </div>
        ))}
      </div>
    </section>
  );
}
