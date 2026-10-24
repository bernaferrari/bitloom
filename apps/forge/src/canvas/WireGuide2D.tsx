import { useLayoutEffect, useRef } from "react";
import { G } from "../model/types";
import { inputPractice } from "../state/inputInteraction";
import { useStore } from "../state/store";
import { useT } from "../ui/useT";
import { canvasOcclusions, observeCanvasControls } from "./canvasOcclusion";
import { overlaps, screenPoint, type SignalCamera } from "./signalLayout";
import type { Scene } from "./scene";
import { useGuideTarget } from "./guideTargets";
import { GUIDE_PILL, GuidePill, guidePillWidth, guideTailPath } from "./GuidePill";

/**
 * The first wire, in the same indigo pulse language as the tour and puzzle 2 (ui/game/TutorialPulse):
 * a pulsing ring on the pin to drag from, a dashed ring where to drop it, one short label. Once wired,
 * a pulsing outline on the switch says to flip it. Only actual user practice retires the guide.
 */
export function WireGuide2D({ scene, camera, width, height }: { scene: Scene; camera: SignalCamera; width: number; height: number }) {
  const t = useT();
  const practiced = useStore(inputPractice, (state) => state.wireLitProject === scene.project.id);
  const from = scene.pinByKey.get("io_A:o");
  const to = scene.pinByKey.get("io_Y:i");
  const source = scene.partById.get("io_A");
  const connected = scene.wires.some((wire) => wire.wire.from.part === "io_A" && wire.wire.from.pin === "o" && wire.wire.to.part === "io_Y" && wire.wire.to.pin === "i");
  const text = connected ? t("tutorial.flipShort") : t("game.dragFrom");
  const help = t(connected ? "tutorial.flip" : "tutorial.connect");
  const group = useRef<SVGGElement>(null);
  const label = useRef<SVGGElement>(null);
  const labelText = useRef<SVGTextElement>(null);
  const plate = useRef<SVGRectElement>(null);
  const tail = useRef<SVGPathElement>(null);
  useGuideTarget(!practiced && !connected && to ? { x: to.pos.x * G, y: to.pos.y * G } : null);
  const x = connected && source ? (source.x0 + source.x1) * G / 2 : (from?.pos.x ?? 0) * G;
  const y = connected && source ? source.y0 * G : (from?.pos.y ?? 0) * G;
  useLayoutEffect(() => {
    const svg = group.current?.ownerSVGElement;
    if (!svg || practiced || !from || !to || !source) return;
    const position = () => {
      if (!label.current || !labelText.current || !plate.current || !tail.current) return;
      const pillWidth = Math.min(width - 20, guidePillWidth(text, labelText.current.getComputedTextLength?.()));
      const point = screenPoint(x, y, camera);
      const left = Math.max(pillWidth / 2 + 10, Math.min(width - pillWidth / 2 - 10, point.x));
      const blocked = canvasOcclusions(svg);
      // Right above the pin, its tail touching the ring; below or further out only when a card is in the way.
      const h = GUIDE_PILL.height;
      const near = connected ? h / 2 + GUIDE_PILL.tail + 8 : GUIDE_PILL.gap;
      const offsets = [-near, near, -near - 28, near + 28];
      const offset = offsets.find((value) => {
        const top = Math.max(h / 2 + 4, Math.min(height - h / 2 - 4, point.y + value));
        return !blocked.some((box) => overlaps({ x: left - pillWidth / 2, y: top - h / 2, w: pillWidth, h }, box));
      });
      label.current.setAttribute("display", offset === undefined ? "none" : "inline");
      if (offset === undefined) return;
      const top = Math.max(h / 2 + 4, Math.min(height - h / 2 - 4, point.y + offset));
      const lx = camera.x + left / camera.zoom;
      const ly = camera.y + top / camera.zoom;
      label.current.setAttribute("transform", `translate(${lx} ${ly}) scale(${1 / camera.zoom})`);
      plate.current.setAttribute("x", String(-pillWidth / 2));
      plate.current.setAttribute("width", String(pillWidth));
      // The tail only when the pill is snug against its target; a pill pushed further out just floats.
      tail.current.setAttribute("d", Math.abs(offset) === near ? guideTailPath(offset > 0, point.x - left, pillWidth) : "");
    };
    position();
    return observeCanvasControls(svg, position);
  }, [scene, camera, width, height, practiced, from, to, source, text, x, y]);
  if (practiced || !from || !to || !source) return null;
  const r = GUIDE_PILL.ring / camera.zoom;
  // Pressing the pill or anywhere in a finger-sized circle around the pin starts the wire from that pin.
  const grab = connected ? {} : { "data-pin": from.spec.id, "data-part-of": from.part, pointerEvents: "all" as const };
  return <g ref={group} className="cs-wire-guide" data-wire-guide={connected ? "flip" : "connect"} pointerEvents="none" role="img" aria-label={help}>
    {connected ? (
      <rect className="cs-tutorial-press" x={source.x0 * G - 5 / camera.zoom} y={source.y0 * G - 5 / camera.zoom} width={(source.x1 - source.x0) * G + 10 / camera.zoom} height={(source.y1 - source.y0) * G + 10 / camera.zoom} rx={10 / camera.zoom} vectorEffect="non-scaling-stroke" />
    ) : <>
      <line className="cs-tutorial-pulse-path" x1={from.pos.x * G} y1={from.pos.y * G} x2={to.pos.x * G} y2={to.pos.y * G} vectorEffect="non-scaling-stroke" />
      <circle className="cs-tutorial-pulse-target" cx={to.pos.x * G} cy={to.pos.y * G} r={r} vectorEffect="non-scaling-stroke" />
      <circle className="cs-tutorial-pulse-ring" cx={from.pos.x * G} cy={from.pos.y * G} r={r} vectorEffect="non-scaling-stroke" />
      <circle className="cs-tutorial-pulse-dot" cx={from.pos.x * G} cy={from.pos.y * G} r={GUIDE_PILL.dot / camera.zoom} />
      <circle className="cs-guide-hit cs-guide-grab" cx={from.pos.x * G} cy={from.pos.y * G} r={22 / camera.zoom} {...grab} />
    </>}
    <g ref={label} className="cs-tutorial-pulse-label cs-guide-grab" data-wire-guide-copy="" {...grab}>
      <GuidePill text={text} width={guidePillWidth(text)} plateRef={plate} textRef={labelText} tailRef={tail} />
    </g>
  </g>;
}
