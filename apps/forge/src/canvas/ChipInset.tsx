import { memo, useMemo } from "react";
import { G, type Circuit, type Project } from "../model/types";
import { LIBRARY, propsOf } from "../model/library";
import { PartBody, rotTransform } from "../render/PartBody";
import { buildScene } from "./scene";

// One level only. A thumbnail uses the child's actual placement and routes;
// it never creates another simulator or recursively unfolds a chip tree.
export const ChipInset = memo(function ChipInset({
  circuit,
  project,
  w,
  h,
}: {
  circuit: Circuit;
  project: Project;
  w: number;
  h: number;
}) {
  const scene = useMemo(() => buildScene(circuit, project), [circuit, project]);
  const x = Math.min(...scene.parts.map((p) => p.x0), ...scene.wires.map((p) => p.x0)) - 2;
  const y = Math.min(...scene.parts.map((p) => p.y0), ...scene.wires.map((p) => p.y0)) - 2;
  const width = Math.max(...scene.parts.map((p) => p.x1), ...scene.wires.map((p) => p.x1)) - x + 2;
  const height = Math.max(...scene.parts.map((p) => p.y1), ...scene.wires.map((p) => p.y1)) - y + 2;
  const scale = Math.min((w - 12) / (width * G), (h - 32) / (height * G));
  function caption(label: string, width: number, height: number) {
    const line = (words: string[]) =>
      Math.min(
        4 / scale,
        height / (words.length + 1),
        (width - 10) / (Math.max(...words.map((s) => s.length)) * 0.62),
      );
    const words = label.trim().split(/\s+/);
    const lines =
      words.length > 1 && line([label]) * scale < 3.5
        ? [
            words.slice(0, Math.ceil(words.length / 2)).join(" "),
            words.slice(Math.ceil(words.length / 2)).join(" "),
          ]
        : [label];
    const size = line(lines);
    // At the preview threshold the smallest caption still occupies nine screen pixels.
    if (size * scale < 3.2) return null;
    return lines.map((text, i) => (
      <text
        key={i}
        x={width / 2}
        y={height / 2 + (i - (lines.length - 1) / 2) * size * 1.24}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={size}
        fontWeight="600"
        fill="var(--text)"
      >
        {text}
      </text>
    ));
  }
  return (
    <g data-circuit-inset="" pointerEvents="none">
      <rect
        x={1}
        y={1}
        width={w - 2}
        height={h - 2}
        rx={5}
        fill="var(--panel)"
        stroke="var(--line-2)"
      />
      <text
        x={w / 2}
        y={12}
        textAnchor="middle"
        fontWeight="650"
        fontSize={Math.min(9, (w - 12) / (0.65 * circuit.name.length))}
        fill="var(--text)"
      >
        {circuit.name}
      </text>
      <svg
        x={6}
        y={16}
        width={w - 12}
        height={h - 32}
        viewBox={[x * G, y * G, width * G, height * G].join(" ")}
      >
        {scene.wires.map((wire) => (
          <path
            key={wire.wire.id}
            d={wire.d}
            stroke={wire.width > 1 ? "var(--sig-bus)" : "var(--text-3)"}
            fill="none"
            strokeWidth={wire.width > 1 ? 3 : 1.8}
          />
        ))}
        {scene.parts.map(({ part, geom }) => (
          <g
            key={part.id}
            transform={
              "translate(" +
              part.x * G +
              " " +
              part.y * G +
              ") " +
              rotTransform(part.rot, geom.w, geom.h)
            }
          >
            {scene.parts.length < 42 && LIBRARY[part.kind]?.isGate ? (
              <PartBody
                part={part}
                props={propsOf(part)}
                w={geom.w}
                h={geom.h}
                pins={geom.pins}
                sig={{}}
                sigKey=""
                preview
              />
            ) : (
              <>
                <rect
                  width={geom.w * G}
                  height={geom.h * G}
                  rx="4"
                  fill={part.kind === "chip" ? "var(--accent-bg)" : "var(--panel-2)"}
                  stroke="var(--text-2)"
                  strokeWidth="2"
                />
                {part.kind === "chip" &&
                  caption(
                    part.label || project.circuits[String(part.props.circuit)]?.name || part.id,
                    geom.w * G,
                    geom.h * G,
                  )}
              </>
            )}
          </g>
        ))}
      </svg>
      <text x={w / 2} y={h - 6} fontSize={7} textAnchor="middle" fill="var(--text-2)">
        {scene.parts.length} parts · Open ↵
      </text>
    </g>
  );
});
