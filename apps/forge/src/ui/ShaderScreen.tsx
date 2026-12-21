import { finalePixel } from "../game/gpuLevels";
import { useMemo, type PointerEvent } from "react";
import { SIDE, imageOf, targetOf } from "../game/pixelImage";
import type { Frame } from "../game/consoleHardware";
import type { Level } from "../game/levels";

export const pixelTip = {
  en: "Tap a pixel or use A to move right and B to move down.",
  pt: "Toque em um pixel ou use A para ir à direita e B para descer.",
  fr: "Touche un pixel ou utilise A pour aller à droite et B pour descendre.",
  hi: "पिक्सेल छुओ या दाएँ जाने के लिए A और नीचे जाने के लिए B दबाओ।",
  "zh-CN": "点选像素，或按 A 向右、按 B 向下。",
  "zh-TW": "點選像素，或按 A 向右、按 B 向下。",
};

export function ShaderScreen({
  level,
  layers = 7,
  inspect,
  frames,
  index,
  label,
}: {
  level: Level;
  layers?: number;
  inspect?: (index: number) => void;
  frames?: Frame[];
  index: number;
  label: string;
}) {
  const output = level.picture?.out ?? level.outputs[0]?.label ?? "C";
  const palette = level.frame?.palette ?? level.picture!.palette;
  const img = useMemo(() => {
    if (frames) return imageOf(frames, output, "got");
    if (level.id === "render" && layers !== 7)
      return Array.from({ length: SIDE * SIDE }, (_, i) =>
        finalePixel(i % SIDE, Math.floor(i / SIDE), layers),
      );
    return targetOf(level);
  }, [level, frames, output, layers]);
  const x = Number(frames?.[index]?.inputs.X ?? index % SIDE);
  const y = Number(frames?.[index]?.inputs.Y ?? Math.floor(index / SIDE));
  function point(event: PointerEvent<SVGSVGElement>) {
    if (!inspect) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const cell = (n: number) => Math.max(0, Math.min(SIDE - 1, Math.floor(n * SIDE)));
    inspect(
      cell((event.clientX - rect.left) / rect.width) +
        SIDE * cell((event.clientY - rect.top) / rect.height),
    );
  }
  return (
    <div data-shader-screen="">
      <svg
        data-probe={inspect ? "" : undefined}
        onPointerDown={(e) => {
          if (inspect && e.isPrimary && e.button === 0) {
            e.currentTarget.setPointerCapture(e.pointerId);
            point(e);
          }
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e);
        }}
        viewBox="0 0 16 16"
        aria-hidden="true"
        shapeRendering="crispEdges"
      >
        {img.map((v, i) => (
          <rect
            key={i}
            x={i % SIDE}
            y={Math.floor(i / SIDE)}
            width={1}
            height={1}
            fill={v === null ? "var(--missing-pixel)" : palette[v]}
          />
        ))}
        <rect
          x={x}
          y={y}
          width={1}
          height={1}
          stroke="var(--cursor-edge)"
          strokeWidth=".23"
          fill="none"
        />
        <rect x={x + 0.26} y={y + 0.26} width=".48" height=".48" fill="var(--cursor-core)" />
      </svg>
      <div role="status">
        <small>{label}</small>
        <span>X={x}</span>
        <span>Y={y}</span>
        <b>
          {output}={img[y * SIDE + x] ?? "?"}
        </b>
      </div>
    </div>
  );
}
