import { useLayoutEffect, useRef } from "react";
import { G } from "../model/types";
import { inputPractice } from "../state/inputInteraction";
import { useStore } from "../state/store";
import { useT } from "../ui/useT";
import { canvasOcclusions, observeCanvasControls } from "./canvasOcclusion";
import { overlaps, screenPoint, type SignalCamera } from "./signalLayout";
import type { Scene } from "./scene";

/** Two quiet, spatial instructions. Only actual user practice retires the guide. */
export function WireGuide2D({ scene, camera, width, height }: { scene: Scene; camera: SignalCamera; width: number; height: number }) {
  const t = useT();
  const practiced = useStore(inputPractice, (state) => state.wireLitProject === scene.project.id);
  const from = scene.pinByKey.get("io_A:o");
  const to = scene.pinByKey.get("io_Y:i");
  const source = scene.partById.get("io_A");
  const connected = scene.wires.some((wire) => wire.wire.from.part === "io_A" && wire.wire.from.pin === "o" && wire.wire.to.part === "io_Y" && wire.wire.to.pin === "i");
  const text = t(connected ? "tutorial.flipShort" : "tutorial.connectShort");
  const help = t(connected ? "tutorial.flip" : "tutorial.connect");
  const group = useRef<SVGGElement>(null);
  const label = useRef<SVGGElement>(null);
  const labelText = useRef<SVGTextElement>(null);
  const plate = useRef<SVGRectElement>(null);
  const leader = useRef<SVGLineElement>(null);
  const x = connected && source ? (source.x0 + source.x1) * G / 2 : (from?.pos.x ?? 0) * G;
  const y = connected && source ? source.y0 * G : (from?.pos.y ?? 0) * G;
  useLayoutEffect(() => {
    const svg = group.current?.ownerSVGElement;
    if (!svg || practiced || !from || !to || !source) return;
    const position = () => {
      if (!label.current || !labelText.current || !plate.current || !leader.current) return;
      const measured = labelText.current.getComputedTextLength?.() || text.length * 7;
      const pillWidth = Math.min(width - 20, Math.max(144, measured + 24));
      const point = screenPoint(x, y, camera);
      const left = Math.max(pillWidth / 2 + 10, Math.min(width - pillWidth / 2 - 10, point.x));
      const blocked = canvasOcclusions(svg);
      const top = [-38, 38, -70, 70].map((offset) => Math.max(18, Math.min(height - 18, point.y + offset))).find((value) => !blocked.some((box) => overlaps({ x: left - pillWidth / 2, y: value - 12, w: pillWidth, h: 24 }, box)));
      label.current.setAttribute("display", top === undefined ? "none" : "inline");
      leader.current.setAttribute("display", top === undefined ? "none" : "inline");
      if (top === undefined) return;
      const lx = camera.x + left / camera.zoom;
      const ly = camera.y + top / camera.zoom;
      label.current.setAttribute("transform", `translate(${lx} ${ly}) scale(${1 / camera.zoom})`);
      plate.current.setAttribute("x", String(-pillWidth / 2));
      plate.current.setAttribute("width", String(pillWidth));
      leader.current.setAttribute("x2", String(lx));
      leader.current.setAttribute("y2", String(ly + (top < point.y ? 12 : -12) / camera.zoom));
    };
    position();
    return observeCanvasControls(svg, position);
  }, [scene, camera, width, height, practiced, from, to, source, text, x, y]);
  if (practiced || !from || !to || !source) return null;
  return <g ref={group} className="cs-wire-guide" data-wire-guide={connected ? "flip" : "connect"} pointerEvents="none" role="img" aria-label={help}>
    <line ref={leader} x1={x} y1={y} x2={x} y2={y} stroke="var(--line-2)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
    {!connected && <>
      <circle cx={from.pos.x * G} cy={from.pos.y * G} r={5 / camera.zoom} fill="none" stroke="var(--accent-2)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <circle cx={to.pos.x * G} cy={to.pos.y * G} r={5 / camera.zoom} fill="none" stroke="var(--accent-2)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <g transform={`translate(${to.pos.x * G} ${to.pos.y * G + 25 / camera.zoom}) scale(${1 / camera.zoom})`} className="cs-signal-pill cs-wire-guide-end" aria-hidden="true"><rect x={-11} y={-10} width={22} height={20} rx={6} /><text>Y</text></g>
    </>}
    <g ref={label} className="cs-signal-pill cs-wire-guide-copy"><rect ref={plate} x={-72} y={-12} width={144} height={24} rx={7} /><text ref={labelText}>{text}</text></g>
  </g>;
}
