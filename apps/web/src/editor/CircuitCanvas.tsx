import type { JSX } from "solid-js";
import { CircuitCanvasHost, type CircuitCanvasProps } from "./circuitCanvasHost";

export type { CircuitCanvasProps };

export function CircuitCanvas(props: CircuitCanvasProps): JSX.Element {
  return <CircuitCanvasHost {...props} />;
}
