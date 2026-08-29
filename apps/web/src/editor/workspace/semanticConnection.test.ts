import { describe, expect, it } from "vitest";
import { planSemanticConnection } from "./semanticConnection";

const components = [{ id: "source" }, { id: "sink" }];
const pins = [
  [{ id: "out", x: 10, y: 20, dir: "out" as const, width: 4 }],
  [{ id: "in", x: 90, y: 20, dir: "in" as const, width: 4 }],
];

describe("planSemanticConnection", () => {
  it("normalizes endpoints and preserves the requested route", () => {
    const plan = planSemanticConnection(
      components,
      { from: { componentIndex: 0, pinId: "out" }, to: { componentIndex: 1, pinId: "in" } },
      (component) => pins[components.indexOf(component)] ?? [],
      (from, to) => [from, { x: 50, y: from.y }, to],
    );
    expect(plan?.verdict).toMatchObject({ valid: true, width: 4 });
    expect(plan?.routed).toEqual([
      { x: 10, y: 20 },
      { x: 50, y: 20 },
      { x: 90, y: 20 },
    ]);
    expect(plan?.endpointOptions).toEqual({
      start: { componentId: "source", pinId: "out", role: "source" },
      end: { componentId: "sink", pinId: "in", role: "target" },
    });
  });

  it("returns a localized-facing invalid verdict without creating endpoints", () => {
    const plan = planSemanticConnection(
      components,
      { from: { componentIndex: 0, pinId: "out" }, to: { componentIndex: 1, pinId: "in" } },
      (component) =>
        pins[components.indexOf(component)]?.map((pin) => ({
          ...pin,
          width: components.indexOf(component) === 0 ? 1 : 4,
        })) ?? [],
      (from, to) => [from, to],
    );
    expect(plan?.verdict).toMatchObject({ valid: false, code: "width-mismatch" });
    expect(plan?.endpointOptions).toBeUndefined();
    expect(plan?.routed).toBeUndefined();
  });

  it("rejects stale component or pin references before routing", () => {
    expect(
      planSemanticConnection(
        components,
        { from: { componentIndex: 9, pinId: "out" }, to: { componentIndex: 1, pinId: "in" } },
        () => [],
        (from, to) => [from, to],
      ),
    ).toBeNull();
  });

  it("routes a reverse request from the resolved driver to the receiver", () => {
    const plan = planSemanticConnection(
      components,
      { from: { componentIndex: 1, pinId: "in" }, to: { componentIndex: 0, pinId: "out" } },
      (component) => pins[components.indexOf(component)] ?? [],
      (from, to) => [from, to],
    );
    expect(plan?.routed).toEqual([
      { x: 10, y: 20 },
      { x: 90, y: 20 },
    ]);
  });
});
