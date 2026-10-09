import { createStore } from "../state/store";
import type { LaneStatus } from "./hubsim";

/**
 * What the running hub is doing right now, for any view that wants it (the order HUD,
 * the 3D delivery building). `seq` bumps every tick; `lanesDelivered` lists the lanes
 * that delivered a correct item on the latest tick, so effects can pop per real delivery.
 */
export interface HubLive {
  orderId: string | null;
  status: LaneStatus[];
  rate: number;
  /** Items delivered toward the current goal (the re-tool run counts from zero). */
  progress: number;
  seq: number;
  lanesDelivered: number[];
}

export const hubLive = createStore<HubLive>({ orderId: null, status: [], rate: 0, progress: 0, seq: 0, lanesDelivered: [] });
