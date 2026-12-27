import { useLabText } from "./labText";
import { useState } from "react";

export function ProgramTrace({
  addresses,
  cycle,
  highlight,
  seek,
}: {
  addresses: number[];
  cycle: number;
  highlight: number | null;
  seek: (target: number) => void;
}) {
  const { say } = useLabText();
  const [preview, setPreview] = useState<number | null>(null);
  const last = addresses.length - 1;
  if (last < 1) return null;
  const start = Math.min(...addresses),
    span = Math.max(4, Math.max(...addresses) - start);
  const x = (i: number) => 6 + (228 * i) / last;
  const y = (pc: number) => 48 - (40 * (pc - start)) / span;
  const points = addresses.map((pc, i) => [x(i), y(pc)].join(","));
  const position = Math.min(cycle, last);
  const target = preview ?? position;
  const address = addresses[target]!;
  return (
    <div data-program-trace="">
      <div data-trace-heading="">
        <span>{say("Replay")}</span>
        <code>
          Cycle {target} · PC {address}
        </code>
      </div>
      <div
        data-trace-plot=""
        title={say("Drag to replay from reset. Use the arrow keys to step through the trace.")}
      >
        <svg viewBox="0 0 240 57" preserveAspectRatio="none" aria-hidden="true">
          <path d="M6 8H234M6 28H234M6 48H234" stroke="var(--line)" strokeDasharray="2 3" />
          <g fill="none" strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round">
            <polyline points={points.join(" ")} stroke="var(--line-2)" />
            <polyline points={points.slice(0, position + 1).join(" ")} stroke="var(--accent)" />
          </g>
          {last < 40 && addresses.map((pc, i) => (
              <path key={i} d={"M" + x(i) + " 54v3"} stroke="var(--text-3)" strokeOpacity=".46" />
            ))}
          {addresses.map((pc, i) =>
            pc === highlight ? (
              <circle
                key={i}
                cx={x(i)}
                cy={y(pc)}
                r={3.6}
                stroke="var(--panel)"
                fill="var(--accent)"
              />
            ) : null,
          )}
          <path d={"M" + x(target) + " 2V54"} stroke="var(--accent)" strokeOpacity=".55" />
          <circle
            cx={x(position)}
            cy={y(addresses[position]!)}
            r={4}
            fill="var(--accent)"
            strokeWidth={1.5}
            stroke="var(--panel)"
          />
          {target !== position && (
            <circle
              cx={x(target)}
              cy={y(address)}
              r={3.5}
              fill="var(--panel)"
              stroke="var(--accent)"
              strokeWidth={2}
            />
          )}
        </svg>
        <input
          type="range"
          aria-label={say("Replay from reset to cycle")}
          min={0}
          max={last}
          value={position}
          aria-valuetext={say("Cycle {position}, PC {n}", { position, n: addresses[position] })}
          onPointerMove={(e) => {
            if (e.pointerType === "touch") return;
            const rect = e.currentTarget.getBoundingClientRect();
            const i = Math.round(((((e.clientX - rect.left) / rect.width) * 240 - 6) * last) / 228);
            setPreview(Math.max(0, Math.min(last, i)));
          }}
          onPointerLeave={() => setPreview(null)}
          onPointerCancel={() => setPreview(null)}
          onKeyDown={() => setPreview(null)}
          onChange={(e) => seek(e.currentTarget.valueAsNumber)}
        />
      </div>
    </div>
  );
}
