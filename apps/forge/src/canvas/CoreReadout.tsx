import { useSyncExternalStore } from "react";
import { coreWord, taps } from "../game/coreArray";
import { engine } from "../state/editor";

// A core package displays its three real output ports. Subscribe to the
// reference too: a stopped core can disagree while its own outputs are still.
export function CoreReadout({
  id,
  reference,
  width,
  height,
}: {
  id: string;
  reference: string;
  width: number;
  height: number;
}) {
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const values = taps.map((t) => {
    const read = (part: string) => coreWord(engine, engine.netAt(part, t.id, "out"));
    const value = read(id);
    return { label: t.id, value, diff: value !== read(reference) };
  });
  const stacked = values.some((v) => v.value.length > 3);
  const changed = values.some((v) => v.diff);
  return (
    <g data-core-readout={id} data-different={changed || undefined} textAnchor="middle">
      <rect
        width={width}
        height={height}
        rx={5}
        strokeWidth={changed ? 3 : 2}
        fill="var(--panel)"
        stroke={changed ? "var(--accent)" : "var(--line-2)"}
      />
      {values.map(({ label, value, diff }, i) => {
        if (stacked) {
          const row = (height - 12) / 3;
          return (
            <g key={label} transform={`translate(6 ${6 + i * row})`} dominantBaseline="central">
              {diff && <rect width={width - 12} height={row - 2} fill="var(--accent)" rx={3} />}
              <text
                x={5}
                y={row / 2}
                textAnchor="start"
                fontSize={16}
                fill={diff ? "white" : "var(--text-2)"}
              >
                {label}
              </text>
              <text
                x={width - 17}
                y={row / 2}
                textAnchor="end"
                fontSize={Math.min(20, ((width - 62) * 1.6) / value.length)}
                fill={diff ? "white" : "var(--text)"}
              >
                {value}
              </text>
            </g>
          );
        }
        const x = (width - 12) / 3;
        return (
          <g key={label} transform={`translate(${6 + (i + 0.5) * x} 0)`}>
            <title>{label + " " + value}</title>
            {diff && (
              <rect
                x={-x / 2 + 1}
                y={6}
                width={x - 2}
                height={height - 12}
                fill="var(--accent)"
                rx={3}
              />
            )}
            <text
              y={height * 0.38}
              fill={diff ? "white" : "var(--text-2)"}
              fontSize={17}
              fontWeight={550}
            >
              {label}
            </text>
            <text
              y={height * 0.74}
              fill={diff ? "white" : "var(--text)"}
              fontSize={Math.min(31, ((x - 4) * 1.62) / value.length)}
              fontWeight={600}
            >
              {value}
            </text>
          </g>
        );
      })}
    </g>
  );
}
