import { For } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { CmosNetwork } from "../lib/implementationDepth";
import {
  cmosGndY,
  cmosInX,
  cmosInY,
  cmosInputLabel,
  cmosOutX,
  cmosOutY,
  cmosVddY,
  cmosYLabel,
} from "./cmosNetworkCanvasModel";

export function CmosNetworkRails(props: {
  locale: LocaleId;
  cell: CmosNetwork;
  stim?: Record<string, "0" | "1"> | undefined;
  width: number;
  height: number;
  yVal: "0" | "1" | "Z" | "X" | string;
}) {
  const vddY = cmosVddY();
  const gndY = cmosGndY(props.height);
  const outX = cmosOutX(props.width);
  const outY = cmosOutY(props.height);
  return (
    <>
      <line x1="24" y1={vddY} x2={props.width - 24} y2={vddY} stroke="#38bdf8" stroke-width="2" />
      <text
        x="28"
        y={vddY - 8}
        fill="#7dd3fc"
        font-size="10"
        style={{ "font-family": "var(--font-mono, monospace)" }}
      >
        {t("cmos.vdd", props.locale)}
      </text>
      <line x1="24" y1={gndY} x2={props.width - 24} y2={gndY} stroke="#fbbf24" stroke-width="2" />
      <text
        x="28"
        y={gndY + 14}
        fill="#fcd34d"
        font-size="10"
        style={{ "font-family": "var(--font-mono, monospace)" }}
      >
        {t("cmos.gnd", props.locale)}
      </text>
      <circle cx={outX} cy={outY} r="10" fill="#34d399" fill-opacity="0.25" stroke="#34d399" />
      <text
        x={outX + 14}
        y={outY + 4}
        fill="#a7f3d0"
        font-size="11"
        style={{ "font-family": "var(--font-mono, monospace)" }}
      >
        {cmosYLabel(props.yVal)}
      </text>
      <line x1={outX - 40} y1={outY} x2={outX - 10} y2={outY} stroke="#64748b" stroke-width="1.5" />
      <For each={props.cell.inputs}>
        {(name, i) => (
          <g>
            <circle
              cx={cmosInX()}
              cy={cmosInY(i())}
              r="8"
              fill="#818cf8"
              fill-opacity="0.3"
              stroke="#a5b4fc"
            />
            <text
              x={cmosInX() - 8}
              y={cmosInY(i()) - 12}
              fill="#c7d2fe"
              font-size="10"
              style={{ "font-family": "var(--font-mono, monospace)" }}
            >
              {cmosInputLabel(name, props.stim?.[name])}
            </text>
          </g>
        )}
      </For>
    </>
  );
}
