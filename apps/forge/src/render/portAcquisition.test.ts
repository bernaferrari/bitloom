import { describe, expect, it } from "vitest";
import { acquirePort } from "./portAcquisition";

describe("screen-space magnetic ports", () => {
  const ports = [{ id: "out", x: 100, y: 80 }, { id: "in", x: 100, y: 94 }];
  it("acquires the same near miss at any zoom and always chooses the closest visible port", () => {
    for (const scale of [.2, .5, 1, 4]) {
      const project = (port: typeof ports[number]) => ({ x: port.x * scale, y: port.y * scale });
      expect(acquirePort([ports[0]!], { x: 100 * scale - 20, y: 80 * scale }, project)?.id).toBe("out");
      expect(acquirePort([ports[0]!], { x: 100 * scale - 23, y: 80 * scale }, project)).toBeNull();
    }
    expect(acquirePort(ports, { x: 100, y: 92 }, (port) => port)?.id).toBe("in");
  });
  it("can exclude the source without silently substituting a farther compatible destination", () => {
    expect(acquirePort(ports, { x: 100, y: 80 }, (port) => port, 22, (port) => port.id !== "out")?.id).toBe("in");
    expect(acquirePort(ports, { x: 100, y: 80 }, () => null)).toBeNull();
  });
});
