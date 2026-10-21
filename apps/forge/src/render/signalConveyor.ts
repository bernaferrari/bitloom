import { makeTrack, sampleTrack, type Track, type TrackPoint } from "../view3d/packets";

export interface ConveyorWire {
  id: string;
  track: Track;
  from: { part: string; pin: string };
  to: { part: string; pin: string };
}

export interface ConveyorLane {
  id: string;
  part: string;
  pin: string;
  dir: "in" | "out";
  /** Sampled in travel order: socket → station for inputs, station → socket for outputs. */
  points: TrackPoint[];
  net: number;
  width: number;
}

export interface ConveyorRoute {
  id: string;
  part?: string;
  pin?: string;
  wire?: string;
}

const portKey = (part: string, pin: string) => JSON.stringify([part, pin]);

/** Assemble visible routes without inventing a gate operation or changing a simulation track. */
export function buildSignalConveyor(wires: readonly ConveyorWire[], lanes: readonly ConveyorLane[]): { tracks: Track[]; routes: ConveyorRoute[] } {
  const laneTracks = lanes.map((lane) => makeTrack(lane.points, lane.net, lane.width));
  const outputs = new Map<string, Track>();
  for (let i = 0; i < lanes.length; i++) {
    const lane = lanes[i]!;
    if (lane.dir === "out") outputs.set(portKey(lane.part, lane.pin), laneTracks[i]!);
  }
  const tracks: Track[] = wires.map((wire) => ({ ...wire.track, phaseOffset: outputs.get(portKey(wire.from.part, wire.from.pin))?.len ?? 0 }));
  const routes: ConveyorRoute[] = wires.map((wire) => ({ id: wire.id, wire: wire.id }));
  const incoming = new Map<string, { wire: ConveyorWire; track: Track }>();
  for (let i = 0; i < wires.length; i++) {
    const wire = wires[i]!;
    // As in the circuit model, a replacement connection is the final wire for an input.
    incoming.set(portKey(wire.to.part, wire.to.pin), { wire, track: tracks[i]! });
  }
  for (let i = 0; i < lanes.length; i++) {
    const lane = lanes[i]!, track = laneTracks[i]!;
    const upstream = incoming.get(portKey(lane.part, lane.pin));
    if (lane.dir === "in" && !upstream) continue;
    track.phaseOffset = lane.dir === "out" ? 0 : upstream!.track.phaseOffset! + upstream!.track.len;
    tracks.push(track);
    routes.push({ id: lane.id, part: lane.part, pin: lane.pin, ...(lane.dir === "in" ? { wire: upstream!.wire.id } : {}) });
  }
  return { tracks, routes };
}

/** Sample a host's three-point quadratic in its own units, including an optional spatial height. */
export function quadraticLane(points: readonly TrackPoint[], steps = 16): TrackPoint[] {
  if (points.length !== 3) return points.slice();
  const count = Number.isFinite(steps) ? Math.max(1, Math.min(256, Math.floor(steps))) : 16;
  const [a, control, b] = points as readonly [TrackPoint, TrackPoint, TrackPoint];
  const hasHeight = points.some((point) => point.h !== undefined);
  const result: TrackPoint[] = [{ ...a }];
  for (let i = 1; i < count; i++) {
    const t = i / count, u = 1 - t;
    result.push({
      x: u * u * a.x + 2 * u * t * control.x + t * t * b.x,
      y: u * u * a.y + 2 * u * t * control.y + t * t * b.y,
      ...(hasHeight ? { h: u * u * (a.h ?? 0) + 2 * u * t * (control.h ?? 0) + t * t * (b.h ?? 0) } : {}),
    });
  }
  result.push({ ...b });
  return result;
}

/** Stop a sampled lane at its processing boundary, with exact cuts measured along its real path. */
export function trimConveyorLane(points: readonly TrackPoint[], startInset = 0, endInset = 0): TrackPoint[] {
  const start = Number.isFinite(startInset) ? Math.max(0, startInset) : 0;
  const end = Number.isFinite(endInset) ? Math.max(0, endInset) : 0;
  if (!start && !end) return points.slice();
  const track = makeTrack(points.slice(), -1, 1), last = track.len - end;
  if (last - start <= 1e-8) return [];
  const hasHeight = points.some((point) => point.h !== undefined);
  const cut = (distance: number): TrackPoint => {
    if (distance === 0) return { ...points[0]! };
    if (distance === track.len) return { ...points.at(-1)! };
    const sample = sampleTrack(track, distance);
    return { x: sample.x, y: sample.y, ...(hasHeight ? { h: sample.h } : {}) };
  };
  const result = [cut(start)];
  for (let i = 1; i < points.length - 1; i++) if (track.cum[i]! > start + 1e-8 && track.cum[i]! < last - 1e-8) result.push(points[i]!);
  result.push(cut(last));
  return result;
}
