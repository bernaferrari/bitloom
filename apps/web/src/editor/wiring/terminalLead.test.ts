import { describe, expect, it } from "vitest";
import { terminalLead } from "./terminalLead";

describe("terminal leads", () => {
  it("leaves the top terminal vertically before turning and keeps the route", () => {
    const points = [
      { x: 20, y: 20 },
      { x: 120, y: 20 },
      { x: 120, y: 80 },
    ];
    const route = terminalLead(points, { x: 0, y: -1 });
    expect(route).toEqual([
      { x: 20, y: 20 },
      { x: 20, y: 0 },
      { x: 120, y: 0 },
      { x: 120, y: 20 },
      { x: 120, y: 80 },
    ]);
    expect(terminalLead(route, { x: 0, y: -1 })).toEqual(route);
  });
  it("approaches a left terminal horizontally", () => {
    const route = terminalLead(
      [
        { x: 100, y: 0 },
        { x: 100, y: 80 },
      ],
      { x: -1, y: 0 },
      true,
    );
    expect(route.slice(-2)).toEqual([
      { x: 80, y: 80 },
      { x: 100, y: 80 },
    ]);
  });
});
