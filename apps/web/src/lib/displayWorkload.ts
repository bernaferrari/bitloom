import type { FactoryHandshakeSample } from "./factoryTransactions";

export type DisplayPixel = Readonly<{
  frameId: string;
  index: number;
  x: number;
  y: number;
  value: "0" | "1" | null;
}>;

export type DisplaySinkState = Readonly<{ outputId: string; value: string }>;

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
export function displayFrameSamples(input: Readonly<{
  frameId: string;
  targetPixels: number;
  sinks: readonly DisplaySinkState[];
  atPs: number;
}>): FactoryHandshakeSample<DisplayPixel>[] {
  const target = Math.max(1, Math.min(MAX_FRAME_PIXELS, Math.floor(input.targetPixels)));
  const sinks = input.sinks.slice().sort((a, b) => {
    const readiness = Number(isBinary(b.value)) - Number(isBinary(a.value));
    return readiness || a.outputId.localeCompare(b.outputId);
  });
  return Array.from({ length: target }, (_, index) => {
    const sink = sinks[index];
    const value = sink && isBinary(sink.value) ? sink.value : null;
    const channelId = sink?.outputId ?? `display.pixel.${index}`;
    return {
      atPs: Math.max(0, input.atPs),
      edge: index,
      channelId,
      phase: "offer" as const,
      data: {
        frameId: input.frameId,
        index,
        x: index % DISPLAY_EDGE,
        y: Math.floor(index / DISPLAY_EDGE),
        value,
      },
      valid: true,
      ready: value !== null,
      causalId: `${input.frameId}:pixel:${index}:${channelId}`,
    };
  });
}
