import { useLayoutEffect, useMemo, useRef } from "react";
import { signalView } from "../state/signalView";
import { useStore } from "../state/store";
import { engine } from "../state/editor";
import { useT } from "../ui/useT";
import type { Scene, SceneNets } from "./scene";
import type { SignalCamera } from "./signalLayout";
import { SignalLayer2D } from "./signalLayer2D";
import type { GateRoadCopy } from "./gateRoadSvg2D";
import "./signalFlow2D.css";
import "./gateRoadSvg2D.css";

/** Values are simulator observations. The animation never writes inputs or computes gate outputs. */
export function SignalFlow2D({ scene, nets, camera, width, height, selection, explainedParts }: { scene: Scene; nets: SceneNets; camera: SignalCamera; width: number; height: number; selection: readonly string[]; explainedParts?: readonly string[] }) {
  const enabled = useStore(signalView, (state) => state.enabled);
  const detail = useStore(signalView, (state) => state.detail);
  const t = useT();
  const values = t("signal.values");
  const observed = t("signal.observed");
  const fanout = t("signal.fanout", { n: "{n}" });
  const legend = t("signal.legend");
  const illustration = t("signal.illustration");
  const clocked = t("signal.clocked");
  const zoomHint = t("signal.zoomHint");
  const both = t("junction.both");
  const all = t("junction.all");
  const any = t("junction.any");
  const different = t("junction.different");
  const flip = t("junction.flip");
  const pass = t("junction.pass");
  const invert = t("junction.invert");
  const guide = t("junction.guide");
  const junction = useMemo<GateRoadCopy>(() => ({ rules: { both, all, any, different, flip, pass }, invert, guide, observed }), [both, all, any, different, flip, pass, invert, guide, observed]);
  const copy = useMemo(() => ({ values, observed, fanout, legend, illustration, clocked, zoomHint, junction }), [values, observed, fanout, legend, illustration, clocked, zoomHint, junction]);
  const root = useRef<SVGGElement>(null);
  const layer = useRef<SignalLayer2D | null>(null);
  useLayoutEffect(() => {
    if (!enabled || !root.current) return;
    const current = new SignalLayer2D(root.current, engine);
    layer.current = current;
    return () => { current.dispose(); layer.current = null; };
  }, [enabled]);
  useLayoutEffect(() => {
    layer.current?.configure({ scene, nets, camera, width, height, selection, explainedParts, detail, copy });
  }, [enabled, detail, scene, nets, camera, width, height, selection, explainedParts, copy]);
  return enabled ? <g ref={root} className="cs-signal-flow" data-signal-flow="2d" pointerEvents="none" role="group" aria-label={values} /> : null;
}
