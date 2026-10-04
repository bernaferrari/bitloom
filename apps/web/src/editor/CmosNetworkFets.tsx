import { For } from "solid-js";
import type { Fet } from "../lib/implementationDepth";
import {
  cmosFetFill,
  cmosFetGlyph,
  cmosFetLabel,
  cmosFetOn,
  cmosFetStroke,
  cmosGndY,
  cmosOutX,
  cmosOutY,
  cmosVddY,
} from "./cmosNetworkCanvasModel";

export function CmosNetworkFets(props: {
  stim?: Record<string, "0" | "1"> | undefined;
  fets: Fet[];
  width: number;
  height: number;
}) {
  const vddY = cmosVddY();
  const gndY = cmosGndY(props.height);
  const outX = cmosOutX(props.width);
  const outY = cmosOutY(props.height);
  const pmos = () => props.fets.filter((f) => f.kind === "pmos");
  const nmos = () => props.fets.filter((f) => f.kind === "nmos");
  function glyph(f: Fet, i: number, kind: "pmos" | "nmos") {
    const g = cmosFetGlyph(f, i, kind, { vddY, outY });
    return { ...g, on: cmosFetOn(props.stim, kind, f.gate) };
  }
  return (
    <>
      <For each={pmos()}>
        {(f, i) => {
          const g = glyph(f, i(), "pmos");
          return (
            <g>
              <rect
                x={g.x - 16}
                y={g.y - 12}
                width="32"
                height="24"
                rx="4"
                fill={cmosFetFill("pmos", g.on)}
                stroke={cmosFetStroke("pmos", g.on)}
              />
              <text x={g.x - 12} y={g.y + 4} fill="var(--info)" font-size="9" class="font-mono">
                {cmosFetLabel("pmos", f.gate)}
              </text>
              <line
                x1={g.x}
                y1={vddY}
                x2={g.x}
                y2={g.y - 12}
                stroke="var(--info)"
                stroke-opacity="0.53"
                stroke-width="1.2"
              />
              <line
                x1={g.x}
                y1={g.y + 12}
                x2={outX - 40}
                y2={outY}
                stroke="var(--info)"
                stroke-opacity="0.4"
                stroke-width="1.2"
              />
            </g>
          );
        }}
      </For>
      <For each={nmos()}>
        {(f, i) => {
          const g = glyph(f, i(), "nmos");
          return (
            <g>
              <rect
                x={g.x - 16}
                y={g.y - 12}
                width="32"
                height="24"
                rx="4"
                fill={cmosFetFill("nmos", g.on)}
                stroke={cmosFetStroke("nmos", g.on)}
              />
              <text x={g.x - 12} y={g.y + 4} fill="var(--warning)" font-size="9" class="font-mono">
                {cmosFetLabel("nmos", f.gate)}
              </text>
              <line
                x1={g.x}
                y1={g.y + 12}
                x2={g.x}
                y2={gndY}
                stroke="var(--warning)"
                stroke-opacity="0.53"
                stroke-width="1.2"
              />
              <line
                x1={g.x}
                y1={g.y - 12}
                x2={outX - 40}
                y2={outY}
                stroke="var(--warning)"
                stroke-opacity="0.4"
                stroke-width="1.2"
              />
            </g>
          );
        }}
      </For>
    </>
  );
}
