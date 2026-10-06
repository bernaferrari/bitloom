import { describe, expect, it } from "vitest";
import type { RenderWire } from "./types";
import {
  buildWireCrossings,
  segmentWithoutCrossings,
  WireCrossingCache,
  wirePathsWithoutCrossings,
} from "./wireCrossings";

const horizontal: RenderWire = {
  id: "a-horizontal",
  points: [
    { x: 0, y: 50 },
    { x: 100, y: 50 },
  ],
  netId: "A",
};
const vertical: RenderWire = {
  id: "b-vertical",
  points: [
    { x: 50, y: 0 },
    { x: 50, y: 100 },
  ],
  netId: "B",
};
const gapCount = (wires: readonly RenderWire[]) =>
  [...buildWireCrossings(wires).gaps.values()].reduce((count, points) => count + points.length, 0);

describe("electrically truthful schematic crossings", () => {
  it("separates a crossing without altering either route or net", () => {
    const before = JSON.stringify([horizontal, vertical]);
    expect([...buildWireCrossings([horizontal, vertical]).gaps]).toEqual([
      ["b-vertical", [{ x: 50, y: 50 }]],
    ]);
    expect(JSON.stringify([horizontal, vertical])).toBe(before);
  });

  it("keeps separation stable when array order, route direction and selection change", () => {
    const changed = [vertical, horizontal].map((wire) => ({
      ...wire,
      selected: true,
      points: wire.points.slice().reverse(),
    }));
    expect([...buildWireCrossings(changed).gaps]).toEqual([
      ...buildWireCrossings([horizontal, vertical]).gaps,
    ]);
  });

  it("does not turn a same-net crossing elsewhere into a local junction", () => {
    expect(gapCount([horizontal, { ...vertical, netId: "A" }])).toBe(1);
  });

  it("joins only both members of an actual persisted junction", () => {
    const junction = { id: "j", x: 50, y: 50, wireIds: [horizontal.id, vertical.id] };
    expect(buildWireCrossings([horizontal, vertical], [junction]).gaps.size).toBe(0);
    expect(
      buildWireCrossings(
        [horizontal, vertical],
        [{ ...junction, wireIds: [horizontal.id, "other"] }],
      ).gaps.size,
    ).toBe(1);
    expect(buildWireCrossings([horizontal, vertical], [{ ...junction, x: 51 }]).gaps.size).toBe(1);
  });

  it("uses saved junction identities even if the junction object has no membership list", () => {
    const wires = [horizontal, vertical].map((wire) => ({ ...wire, junctionIds: ["j"] }));
    expect(buildWireCrossings(wires, [{ id: "j", x: 50, y: 50 }]).gaps.size).toBe(0);
  });

  it("keeps common pin endpoints attached but separates merely coincident endpoints", () => {
    const first = {
      ...horizontal,
      points: [
        { x: 0, y: 50 },
        { x: 50, y: 50 },
      ],
      end: { componentId: "source", pinId: "Y" },
    };
    const second = {
      ...vertical,
      points: [
        { x: 50, y: 50 },
        { x: 50, y: 100 },
      ],
      start: first.end,
    };
    expect(gapCount([first, second])).toBe(0);
    expect(gapCount([first, { ...second, start: { componentId: "other", pinId: "Y" } }])).toBe(1);
    const legacy = [first, second].map(({ start: _start, end: _end, ...wire }) => ({
      ...wire,
      netId: "shared",
    }));
    expect(gapCount(legacy)).toBe(0);
  });

  it("keeps a dangling T-shaped endpoint visibly detached", () => {
    const touching = {
      ...vertical,
      points: [
        { x: 50, y: 0 },
        { x: 50, y: 50 },
      ],
    };
    const gaps = buildWireCrossings([horizontal, touching]).gaps.get(touching.id)!;
    expect(wirePathsWithoutCrossings(touching.points, gaps, 4.5)).toEqual([
      [
        { x: 50, y: 0 },
        { x: 50, y: 45.5 },
      ],
    ]);
  });

  it("deduplicates elbows and repeated points without depending on route direction", () => {
    const elbow = {
      ...vertical,
      points: [
        { x: 50, y: 0 },
        { x: 50, y: 50 },
        { x: 50, y: 50 },
        { x: 100, y: 100 },
      ],
    };
    expect(gapCount([horizontal, elbow])).toBe(1);
    expect([...buildWireCrossings([horizontal, elbow]).gaps]).toEqual([
      ...buildWireCrossings([horizontal, { ...elbow, points: elbow.points.slice().reverse() }])
        .gaps,
    ]);
  });

  it("does not invent crossing symbols for parallel or collinear overlaps", () => {
    expect(
      gapCount([
        horizontal,
        {
          ...horizontal,
          id: "overlap",
          points: [
            { x: 20, y: 50 },
            { x: 120, y: 50 },
          ],
        },
      ]),
    ).toBe(0);
    expect(
      gapCount([
        horizontal,
        {
          ...horizontal,
          id: "parallel",
          points: [
            { x: 0, y: 60 },
            { x: 100, y: 60 },
          ],
        },
      ]),
    ).toBe(0);
  });

  it("handles diagonal imports and omits invalid geometry", () => {
    const diagonal = {
      ...vertical,
      points: [
        { x: 0, y: 0 },
        { x: 100, y: 100 },
      ],
    };
    expect(gapCount([horizontal, diagonal])).toBe(1);
    expect(
      gapCount([
        horizontal,
        {
          ...diagonal,
          points: [
            { x: NaN, y: 0 },
            { x: 100, y: 100 },
          ],
        },
      ]),
    ).toBe(0);
  });

  it("leaves hidden-floor references out and emphasizes the active visible route", () => {
    expect(gapCount([horizontal, { ...vertical, layerHidden: true }])).toBe(0);
    expect([
      ...buildWireCrossings([{ ...horizontal, layerDim: true }, vertical]).gaps.keys(),
    ]).toEqual([horizontal.id]);
  });

  it("uses actual elevation in spatial views and never adds a fictional vertical bridge", () => {
    const raised = { ...vertical, points: vertical.points.map((point) => ({ ...point, z: 114 })) };
    const lower = {
      ...horizontal,
      points: horizontal.points.map((point) => ({ ...point, z: 14 })),
    };
    expect(gapCount([lower, raised])).toBe(0);
    expect([
      ...buildWireCrossings([
        lower,
        { ...raised, points: raised.points.map((point) => ({ ...point, z: 14 })) },
      ]).gaps.values(),
    ]).toEqual([[{ x: 50, y: 50, z: 14 }]]);
  });
});

describe("crossing drawing and work bounds", () => {
  it("caches value, flow and selection updates but invalidates changed electrical membership", () => {
    const cache = new WireCrossingCache();
    const first = cache.update([horizontal, vertical]);
    expect(
      cache.update(
        [horizontal, vertical].map((wire) => ({ ...wire, value: "1", selected: true, flowT: 0.5 })),
      ),
    ).toBe(first);
    const connected = cache.update(
      [horizontal, vertical],
      [{ id: "j", x: 50, y: 50, wireIds: [horizontal.id, vertical.id] }],
    );
    expect(connected).not.toBe(first);
    expect(connected.gaps.size).toBe(0);
  });

  it("does no pairwise work for thousands of parallel orthogonal runs", () => {
    const wires = Array.from({ length: 4000 }, (_, i) => ({
      id: String(i),
      points: [
        { x: 0, y: i },
        { x: 10000, y: i },
      ],
    }));
    const crossings = buildWireCrossings(wires);
    expect(crossings.candidateChecks).toBe(0);
    expect(crossings.gaps.size).toBe(0);
  });

  it("rejects sparse opposing segments through the index instead of scanning all pairs", () => {
    const wires = Array.from({ length: 1000 }, (_, i) => [
      {
        id: `h-${i}`,
        points: [
          { x: i * 100, y: i * 100 },
          { x: i * 100 + 20, y: i * 100 },
        ],
      },
      {
        id: `v-${i}`,
        points: [
          { x: i * 100 + 10, y: i * 100 - 10 },
          { x: i * 100 + 10, y: i * 100 + 10 },
        ],
      },
    ]).flat();
    const crossings = buildWireCrossings(wires);
    expect(crossings.candidateChecks).toBe(1000);
    expect([...crossings.gaps.values()].flat()).toHaveLength(1000);
  });

  it("retains every dense crossing instead of silently capping essential circuit information", () => {
    const wires = Array.from({ length: 50 }, (_, i) => [
      {
        id: `a-h-${i}`,
        points: [
          { x: 0, y: i },
          { x: 49, y: i },
        ],
      },
      {
        id: `b-v-${i}`,
        points: [
          { x: i, y: 0 },
          { x: i, y: 49 },
        ],
      },
    ]).flat();
    expect([...buildWireCrossings(wires).gaps.values()].flat()).toHaveLength(2500);
  });

  it.each([0.25, 1, 4])("keeps a 9px separation at %s zoom and preserves endpoints", (zoom) => {
    const paths = wirePathsWithoutCrossings(vertical.points, [{ x: 50, y: 50 }], 4.5 / zoom);
    expect(paths[0]![0]).toEqual(vertical.points[0]);
    expect(paths.at(-1)!.at(-1)).toEqual(vertical.points.at(-1));
    expect((paths[1]![0]!.y - paths[0]!.at(-1)!.y) * zoom).toBeCloseTo(9);
  });

  it("merges adjacent gaps and keeps ungapped elbows as one rounded polyline", () => {
    const points = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
    ];
    const paths = wirePathsWithoutCrossings(
      points,
      [
        { x: 50, y: 0 },
        { x: 53, y: 0 },
      ],
      5,
    );
    expect(paths).toHaveLength(2);
    expect(paths[0]).toEqual([
      { x: 0, y: 0 },
      { x: 45, y: 0 },
    ]);
    expect(paths[1]![0]!.x).toBeCloseTo(58);
    expect(paths[1]![0]!.y).toBe(0);
    expect(paths[1]!.slice(1)).toEqual(points.slice(1));
  });

  it("preserves vertical leads and never clips another elevation", () => {
    const a = { x: 50, y: 50, z: 14 },
      b = { x: 50, y: 50, z: 114 };
    expect(segmentWithoutCrossings(a, b, [{ x: 50, y: 50, z: 14 }], 5)).toEqual([[a, b]]);
    const c = { x: 100, y: 50, z: 114 };
    expect(segmentWithoutCrossings(b, c, [{ x: 70, y: 50, z: 14 }], 5)).toEqual([[b, c]]);
  });
});
