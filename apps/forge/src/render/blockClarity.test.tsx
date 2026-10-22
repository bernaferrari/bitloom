// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PartBody } from "./PartBody";
import { partGeom, propsOf } from "../model/library";
import type { Part, Project, Rot } from "../model/types";

const project: Project = { id: "p", name: "p", main: "c", circuits: {}, updatedAt: 0 };
function render(kind: string, rot: Rot = 0) {
  const part: Part = { id: "part", kind, x: 0, y: 0, rot, props: { bits: 8 } };
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(<svg><PartBody part={part} props={propsOf(part)} {...partGeom(part, project)} sig={{ q: { v: 85, u: 0, w: 8 } }} sigKey="85" /></svg>);
  return host;
}
describe("readable block and bus detailing", () => {
  it("separates the counter word from its terminal label rows", () => {
    const host = render("counter"), texts = [...host.querySelectorAll("text")];
    const word = texts.find(text => text.textContent === "0x55")!, title = texts.find(text => text.textContent === "Counter")!, maximum = texts.find(text => text.textContent === "max")!;
    expect(Number(word.getAttribute("y")) + 4.5).toBeLessThan(Number(maximum.getAttribute("y")) - 3);
    expect(Number(title.getAttribute("y")) + 4.5).toBeLessThan(Number(word.getAttribute("y")) - 4.5);
  });
  it.each([0, 1, 2, 3] as const)("keeps upright pin names anchored into the rotated body (%s)", rot => {
    const host = render("counter", rot), texts = [...host.querySelectorAll("text")];
    const enable = texts.find(text => text.textContent === "en")!;
    const maximum = texts.find(text => text.textContent === "max")!;
    expect(enable.getAttribute("text-anchor")).toBe(["start", "middle", "end", "middle"][rot]);
    expect(maximum.getAttribute("text-anchor")).toBe(["end", "middle", "start", "middle"][rot]);
  });
  it.each(["split", "merge"])("draws %s as one cable fanning into labelled strands", kind => {
    const host = render(kind), housing = host.querySelector("[data-breakout-housing]")!;
    // The grab area spans the whole footprint; the cable and its strands carry the meaning.
    expect(Number(housing.getAttribute("width"))).toBe(20);
    expect(host.querySelectorAll("[data-breakout-socket]")).toHaveLength(8);
    expect(host.querySelectorAll("[data-breakout-bus-socket]")).toHaveLength(1);
    expect([...host.querySelectorAll(".pin-label")].map((label) => label.textContent)).toEqual(["0", "1", "2", "3", "4", "5", "6", "7"]);
    expect(host.querySelectorAll("line[y1][y2]").length).toBe(8);
  });
});
