import { Suspense, lazy, type ComponentProps } from "react";

// three.js is the heaviest dependency; only download it when a 3D view is actually shown.
const Inner = lazy(() => import("./Scene3D").then((m) => ({ default: m.Scene3D })));

export function Scene3D(props: ComponentProps<typeof Inner>) {
  return (
    <Suspense fallback={<div className="scene3d scene-loading">Loading 3D…</div>}>
      <Inner {...props} />
    </Suspense>
  );
}
