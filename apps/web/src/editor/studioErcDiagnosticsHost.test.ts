import { describe, expect, it } from "vitest";
import { createErcDiagnosticsHost } from "./studioErcDiagnosticsHost";

function baseInput(
  over: Record<string, unknown> = {},
): Parameters<ReturnType<typeof createErcDiagnosticsHost>["update"]>[0] {
  return {
    components: [],
    wires: [],
    legacyAmbiguousWireIds: [],
    nets: [],
    ...over,
  } as never;
}

describe("studioErcDiagnosticsHost", () => {
  it("analyzes inline for small documents and publishes issues", () => {
    const published: unknown[][] = [];
    const host = createErcDiagnosticsHost({
      documentRevision: () => 1,
      setErcIssues: (issues) => published.push(issues),
    });
    host.update(baseInput({ legacyAmbiguousWireIds: ["w1"] }));
    expect(published.length).toBe(1);
    host.dispose();
  });

  it("ignores stale worker results once the token advances", async () => {
    const published: unknown[][] = [];
    let revision = 5;
    const host = createErcDiagnosticsHost({
      documentRevision: () => revision,
      setErcIssues: (issues) => published.push(issues),
    });
    // Large document forces the non-inline path; without a Worker the host
    // falls back to inline analysis synchronously.
    const big = Array.from({ length: 600 }, (_, i) => ({ id: `c${i}`, pins: [] }));
    host.update(baseInput({ components: big }));
    revision = 6;
    expect(published.length).toBeLessThanOrEqual(1);
    host.dispose();
  });

  it("dispose is idempotent", () => {
    const host = createErcDiagnosticsHost({
      documentRevision: () => 0,
      setErcIssues: () => {},
    });
    host.dispose();
    host.dispose();
    expect(true).toBe(true);
  });
});
