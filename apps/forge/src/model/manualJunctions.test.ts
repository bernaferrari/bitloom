import { expect, it } from "vitest";
import { manualJunctions } from "./manualJunctions";

it("marks a manual T branch, but never joins different signals", () => {
  const routes = new Map([
    ["trunk", [{ x: 0, y: 0 }, { x: 10, y: 0 }]],
    ["tap", [{ x: 0, y: 0 }, { x: 5, y: 0 }, { x: 5, y: 5 }]],
  ]);
  const requests = [{ id: "trunk", src: "A" }, { id: "tap", src: "A", via: [{ x: 5, y: 0 }] }];
  expect(manualJunctions(requests, routes)).toEqual([{ x: 5, y: 0, wire: "tap" }]);
  expect(manualJunctions([requests[0]!, { ...requests[1]!, src: "B" }], routes)).toEqual([]);
});
it("does not mark bends or duplicated routes as junctions", () => {
  const points = [{ x: 0, y: 0 }, { x: 5, y: 0 }, { x: 5, y: 5 }];
  expect(manualJunctions([{ id: "a", src: "A", via: [points[1]] }, { id: "b", src: "A" }], new Map([["a", points], ["b", points]]))).toEqual([]);
});
