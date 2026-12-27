import { describe, expect, it } from "vitest";
import { showPackageOverview, topKey, type TopInput } from "./tokens3d";

describe("3D package printing", () => {
  it("restores the pin legend up close without flickering at the crossover", () => {
    let overview = true;
    const states = [10, 18, 20, 18, 17, 16].map((size) => {
      overview = showPackageOverview(size, overview);
      return overview;
    });
    expect(states).toEqual([true, true, false, false, false, true]);
  });

  it("refreshes edited artwork independently from the detailed print", () => {
    const part = { id: "main", kind: "chip", x: 0, y: 0, rot: 0, props: {} } as const;
    const input: TopInput = { part, props: {}, pins: [], w: 16, h: 16, sig: {} };
    const key = (symbol: string, overview: boolean) =>
      topKey({ ...input, chip: { name: "CPU", symbol, overview } });
    const stage = (face: "code" | "math") => topKey({ ...input, chip: { name: "CPU", face, overview: true } });
    expect(stage("code")).not.toBe(stage("math"));
    const before = "10".repeat(32);
    const after = "01".repeat(32);
    expect(key(before, true)).not.toBe(key(before, false));
    expect(key(before, true)).not.toBe(key(after, true));
    expect(key(before, false)).toBe(key(after, false));
  });
});
