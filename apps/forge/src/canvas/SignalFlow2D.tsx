import { useLayoutEffect, useMemo, useRef } from "react";
import { signalView } from "../state/signalView";
import { useStore } from "../state/store";
import { engine } from "../state/editor";
import { useT } from "../ui/useT";
import type { Scene, SceneNets } from "./scene";
import type { SignalCamera } from "./signalLayout";
import { SignalLayer2D } from "./signalLayer2D";
import "./signalFlow2D.css";

/** Values are static simulator observations. The layer never writes inputs or computes gate outputs. */
export function SignalFlow2D({ scene, nets, camera, width, height, selection }: { scene: Scene; nets: SceneNets; camera: SignalCamera; width: number; height: number; selection: readonly string[]; explainedParts?: readonly string[] }) {
  const enabled = useStore(signalView, (state) => state.enabled);
  const detail = useStore(signalView, (state) => state.detail);
  const t = useT();
  const values = t("signal.values");
  const fanout = t("signal.fanout", { n: "{n}" });
  const legend = t("signal.legend");
  const illustration = t("signal.illustration");
  const clocked = t("signal.clocked");
  const zoomHint = t("signal.zoomHint");
  const copy = useMemo(() => ({ fanout, legend, illustration, clocked, zoomHint }), [fanout, legend, illustration, clocked, zoomHint]);
  const root = useRef<SVGGElement>(null);
  const layer = useRef<SignalLayer2D | null>(null);
  useLayoutEffect(() => {
    if (!enabled || !root.current) return;
    const current = new SignalLayer2D(root.current, engine);
    layer.current = current;
    return () => { current.dispose(); layer.current = null; };
  }, [enabled]);
  useLayoutEffect(() => {
    layer.current?.configure({ scene, nets, camera, width, height, selection, detail, copy });
  }, [enabled, detail, scene, nets, camera, width, height, selection, copy]);
  return enabled ? <g ref={root} className="cs-signal-flow" data-signal-flow="2d" pointerEvents="none" role="group" aria-label={values} /> : null;
}
