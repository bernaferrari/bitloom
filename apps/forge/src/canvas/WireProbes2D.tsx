import { memo, useEffect, useSyncExternalStore, type CSSProperties } from "react";
import type { Vec } from "../model/types";
import { editor, engine, type Camera } from "../state/editor";
import { useStore } from "../state/store";
import { signalDisplay } from "../render/signalPresentation";
import type { Scene, SceneNets, WireInfo } from "./scene";
import { cycleProbeFormat, pruneProbes, wireProbeStore } from "./wireProbes";
import { formatProbe, valueBases } from "./valueBases";
import { probeText } from "./wireProbeCopy";
import "./wireProbes.css";

const anchorCache = new WeakMap<WireInfo, Vec>();

/** Middle of the wire's longest straight run (a third of the way along when a name marker already sits mid-run). */
function anchorOf(info: WireInfo): Vec {
  const hit = anchorCache.get(info);
  if (hit) return hit;
  let best = 0;
  let length = -1;
  for (let i = 1; i < info.px.length; i++) {
    const a = info.px[i - 1]!;
    const b = info.px[i]!;
    const d = Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
    if (d > length) {
      length = d;
      best = i;
    }
  }
  const a = info.px[best - 1] ?? info.px[0] ?? { x: 0, y: 0 };
  const b = info.px[best] ?? a;
  const t = info.wire.label ? 0.28 : 0.5;
  const point = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  anchorCache.set(info, point);
  return point;
}

/**
 * Pinned values: a small mono tag on each probed wire, reading its live value like a cable marker.
 * Only this layer follows the simulation; the board itself does not re-render for it.
 */
export const WireProbes2D = memo(function WireProbes2D({ scene, nets, cam }: { scene: Scene; nets: SceneNets; cam: Camera }) {
  const project = useStore(editor, (s) => s.project);
  const locale = useStore(editor, (s) => s.locale);
  const probes = useStore(wireProbeStore, (s) => s.byProject[project.id]);
  useSyncExternalStore(probes ? engine.subscribe : idle, engine.getVersion);
  useEffect(() => pruneProbes(project), [project]);
  if (!probes || cam.zoom < 0.35) return null;
  const badges = [];
  for (const [id, format] of Object.entries(probes)) {
    const info = scene.wireById.get(id);
    if (!info || info.px.length < 2) continue;
    const width = info.width;
    const value = engine.value(nets.wire[info.idx] ?? -1, width);
    const tone = signalDisplay(value.v, value.u, width,value).tone;
    const text = formatProbe(value.v, value.u, width, width > 1 ? format : "bin",value);
    const at = anchorOf(info);
    const all = valueBases(value.v, value.u, width,value).join(" · ");
    badges.push(
      <button
        key={id}
        type="button"
        className="cs-wire-probe cs-canvas-overlay"
        data-tone={tone}
        data-wire-probe={id}
        style={{ "--canvas-overlay-x": `${(at.x - cam.x) * cam.zoom}px`, "--canvas-overlay-y": `${(at.y - cam.y) * cam.zoom}px` } as CSSProperties}
        title={width > 1 ? `${all} · ${probeText(locale, "cycle")}` : all}
        aria-label={`${probeText(locale, "probe")} · ${format}: ${text} · ${all}`}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={() => width > 1 && cycleProbeFormat(id)}
      >
        {text}
      </button>,
    );
  }
  return <div className="cs-wire-probes" aria-live="off">{badges}</div>;
});

const idle = () => () => {};
