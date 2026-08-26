import { createEffect, onCleanup, onMount } from "solid-js";
import { CircuitCanvasWorkspace } from "./CircuitCanvasWorkspace";
import { createCircuitCanvasRuntime } from "./circuitCanvasRuntime";
import type { CircuitCanvasProps } from "./circuitCanvasSession";

export type { CircuitCanvasProps };

export function CircuitCanvasHost(props: CircuitCanvasProps) {
  const rt = createCircuitCanvasRuntime(props);
  onMount(() => {
    const dispose = rt.attach();
    onCleanup(() => dispose?.());
  });
  createEffect(() => {
    rt.trackRefreshDeps();
    rt.refresh();
  });
  return <CircuitCanvasWorkspace {...rt.workspace()} />;
}
