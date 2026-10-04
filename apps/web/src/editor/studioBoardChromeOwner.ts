export function chromeSelectedWire(
  ids: readonly string[],
  pointsFor: (id: string) => readonly number[] | null,
): Readonly<{
  count: number;
  points: readonly number[] | null;
  id: string | undefined;
}> {
  const id = ids.length === 1 ? ids[0] : undefined;
  return {
    count: ids.length,
    points: id ? pointsFor(id) : null,
    id,
  };
}

export function chromeSelectedWireProps(
  ids: readonly string[],
  pointsFor: (id: string) => readonly number[] | null,
) {
  const wire = chromeSelectedWire(ids, pointsFor);
  return {
    selectedWireCount: wire.count,
    selectedWirePoints: wire.points,
    selectedWireId: wire.id,
  };
}

export function chromeWireHintLabel<T>(preview: T | null, copy: (preview: T) => string): string {
  return preview ? copy(preview) : "";
}

export type ChromeCpiScore = Readonly<{
  cpi: number;
  ipc: number;
  stalls: number;
  title?: string;
  stages?: number;
}>;

export function chromeMetricsCpi(
  live: ChromeCpiScore | null,
  labels: readonly string[],
  factory: Readonly<{
    detect: (labels: readonly string[]) => string | null;
    score: (factoryId: string) => ChromeCpiScore | null;
  }>,
): ChromeCpiScore | null {
  if (live) return live;
  const factoryId = factory.detect(labels);
  return factoryId ? factory.score(factoryId) : null;
}

export function peerScreenCss(
  point: Readonly<{ x: number; y: number }>,
  toScreen:
    | ((point: Readonly<{ x: number; y: number }>) => Readonly<{ x: number; y: number }>)
    | null,
): Readonly<{ left: string; top: string }> {
  if (!toScreen) return { left: "0px", top: "0px" };
  const screen = toScreen(point);
  return { left: `${screen.x}px`, top: `${screen.y}px` };
}
