/**
 * Events emitted by the 2D canvas' signal-flow layer. Other modules (hub UI, sound, stats) can subscribe
 * without touching the canvas.
 *
 *   import { onDelivery } from "../canvas/flowEvents";
 *   useEffect(() => onDelivery((d) => console.log(d.part, d.value)), []);
 */

export interface Delivery {
  /** Id of the hub terminal part that received the packet (e.g. "hub_o0_Y"). */
  part: string;
  pin: string;
  /** Lane parsed from the terminal id, or -1. */
  lane: number;
  value: number;
  width: number;
}

type Fn = (d: Delivery) => void;
const listeners = new Set<Fn>();

/** Called whenever a travelling packet reaches a hub delivery terminal (`hub_o*`). Returns an unsubscribe. */
export function onDelivery(fn: Fn): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function emitDelivery(d: Delivery) {
  for (const l of listeners) l(d);
}

export function laneOf(partId: string) {
  const m = partId.match(/^hub_[io](\d+)_/);
  return m ? Number(m[1]) : -1;
}
