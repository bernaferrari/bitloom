import { Suspense, lazy, type ComponentProps } from "react";
import { editor } from "../state/editor";

const load = () => import("./Scene3D");
const Inner = lazy(() => load().then((m) => ({ default: m.Scene3D })));

/** Prefetch on intent. An idle 2D session should never need Three.js. */
export function preload3D() {
  void load().catch(() => {
    // A failed speculative load must not interrupt a working 2D session.
  });
}

export function Scene3D(props: ComponentProps<typeof Inner>) {
  // coming from the 2D canvas, it stays visible underneath while the chunk loads: no "loading" card
  const quiet = props.interactive !== false && editor.get().viewFrom === "2d";
  return (
    <Suspense fallback={quiet ? null : <div className="scene3d scene-loading">Loading 3D…</div>}>
      <Inner {...props} />
    </Suspense>
  );
}
