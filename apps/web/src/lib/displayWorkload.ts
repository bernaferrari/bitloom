import type { FactoryHandshakeSample } from "./factoryTransactions";

export type DisplayPixel = Readonly<{
  frameId: string;
  index: number;
  x: number;
  y: number;
  value: "0" | "1" | null;
}>;

export type DisplaySinkState = Readonly<{
  outputId: string;
  value: string;
  /** Last transition of this sink in the canonical run, when available. */
  settledAtPs?: number;
}>;

const DISPLAY_EDGE = 8;
const MAX_FRAME_PIXELS = DISPLAY_EDGE * DISPLAY_EDGE;

function isBinary(value: string): value is "0" | "1" {
  return value === "0" || value === "1";
}

/**
 * Turn one display scan into native finite-order handshake evidence.
 *
 * Every requested pixel is an offer. A settled binary output lane makes that
 * pixel ready; missing/X/Z lanes remain backpressured. Unlike the legacy trace
 * adapter, an arbitrary transition cannot masquerade as a complete frame.
 */
export function displayFrameSamples(
  input: Readonly<{
    frameId: string;
    targetPixels: number;
    sinks: readonly DisplaySinkState[];
    /** Modeled order-open timestamp from the run state, not wall time. */
    orderOpenPs: number;
    /** Modeled settle horizon from the timed simulator execution. */
    settleAtPs?: number;
  }>,
): FactoryHandshakeSample<DisplayPixel>[] {
  const target = Math.max(1, Math.min(MAX_FRAME_PIXELS, Math.floor(input.targetPixels)));
  const offerAtPs = Number.isFinite(input.orderOpenPs) ? Math.max(0, input.orderOpenPs) : 0;
  const settleAtPs = Number.isFinite(input.settleAtPs) ? Math.max(0, input.settleAtPs ?? 0) : 0;
  if (settleAtPs <= offerAtPs) return [];
  const settled = [
    ...new Map(
      input.sinks
        .filter((sink) => isBinary(sink.value))
        .map((sink) => [sink.outputId, sink] as const),
    ).values(),
  ]
    .sort((a, b) => a.outputId.localeCompare(b.outputId))
    .slice(0, target);
  return Array.from({ length: target }, (_, index) => {
    const sink = settled[index];
    const channelId = sink?.outputId ?? `display.pixel.${index}`;
    const value = sink ? (sink.value as "0" | "1") : null;
    const data = {
      frameId: input.frameId,
      index,
      x: index % DISPLAY_EDGE,
      y: Math.floor(index / DISPLAY_EDGE),
      value,
    };
    const causalId = `${input.frameId}:pixel:${index}:${channelId}`;
    const offer = {
      atPs: offerAtPs,
      edge: index,
      channelId,
      phase: "offer" as const,
      data,
      valid: true,
      ready: sink !== undefined,
      causalId,
    };
    if (!sink) return offer;
    const completedAtPs = Number.isFinite(sink.settledAtPs)
      ? Math.max(offerAtPs, Math.min(settleAtPs, sink.settledAtPs!))
      : settleAtPs;
    return [
      offer,
      {
        atPs: completedAtPs,
        edge: index,
        channelId,
        phase: "complete" as const,
        data,
        valid: true,
        ready: true,
        causalId,
      },
    ];
  }).flat();
}
