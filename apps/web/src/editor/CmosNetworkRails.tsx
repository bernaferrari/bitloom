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
      <line
        x1="24"
        y1={vddY}
        x2={props.width - 24}
        y2={vddY}
        stroke="var(--info)"
        stroke-width="2"
      />
      <text x="28" y={vddY - 8} fill="var(--info)" font-size="10" class="font-mono">
        {t("cmos.vdd", props.locale)}
      </text>
      <line
        x1="24"
        y1={gndY}
        x2={props.width - 24}
        y2={gndY}
        stroke="var(--warning)"
        stroke-width="2"
      />
      <text x="28" y={gndY + 14} fill="var(--warning)" font-size="10" class="font-mono">
        {t("cmos.gnd", props.locale)}
      </text>
      <circle
        cx={outX}
        cy={outY}
        r="10"
        fill="var(--success)"
        fill-opacity="0.25"
        stroke="var(--success)"
      />
      <text x={outX + 14} y={outY + 4} fill="var(--success)" font-size="11" class="font-mono">
        {cmosYLabel(props.yVal)}
      </text>
      <line
        x1={outX - 40}
        y1={outY}
        x2={outX - 10}
        y2={outY}
        stroke="var(--muted-foreground)"
        stroke-width="1.5"
      />
      <For each={props.cell.inputs}>
        {(name, i) => (
          <g>
            <circle
              cx={cmosInX()}
              cy={cmosInY(i())}
              r="8"
              fill="var(--accent)"
              fill-opacity="0.3"
              stroke="var(--accent)"
            />
            <text
              x={cmosInX() - 8}
              y={cmosInY(i()) - 12}
              fill="var(--accent)"
              font-size="10"
              class="font-mono"
            >
              {cmosInputLabel(name, props.stim?.[name])}
            </text>
          </g>
        )}
      </For>
    </>
  );
}
