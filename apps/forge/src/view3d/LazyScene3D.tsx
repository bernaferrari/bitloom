import { Suspense, lazy, type ComponentProps } from "react";
import { editor } from "../state/editor";

// three.js is the heaviest dependency; only download it when a 3D view is shown (or the browser is idle).
const load = () => import("./Scene3D");
const Inner = lazy(() => load().then((m) => ({ default: m.Scene3D })));

/** Warm the 3D chunk in the background so switching views is just a camera move. */
let warmed = false;
export function preload3D() {
  if (warmed || typeof window === "undefined") return;
  warmed = true;
  const go = () => void load().catch(() => (warmed = false));
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
  if (idle) idle(go, { timeout: 4000 });
  else setTimeout(go, 1500);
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
