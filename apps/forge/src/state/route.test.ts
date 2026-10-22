// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { emptyProject } from "./editor";
import { parseRoute, routeFor } from "./route";

const state = (screen: Parameters<typeof routeFor>[0]["screen"], extra: Partial<Parameters<typeof routeFor>[0]> = {}) => ({
  screen,
  courseTopic: "gates",
  programId: undefined,
  project: emptyProject("Route test"),
  ...extra,
}) as Parameters<typeof routeFor>[0];

describe("hash routes", () => {
  it("writes and reads back every screen", () => {
    expect(routeFor(state("home"))).toBe("#/");
    expect(parseRoute("#/")).toEqual({ screen: "home" });

    expect(routeFor(state("research"))).toBe("#/map");
    expect(parseRoute("#/map")).toEqual({ screen: "research" });

    expect(routeFor(state("journey"))).toBe("#/progress");
    expect(parseRoute("#/progress")).toEqual({ screen: "journey" });

    expect(routeFor(state("course", { courseTopic: "half adder" }))).toBe("#/learn/half%20adder");
    expect(parseRoute("#/learn/half%20adder")).toEqual({ screen: "course", topic: "half adder" });
    expect(parseRoute("#/learn")).toEqual({ screen: "course", topic: undefined });

    expect(routeFor(state("programs"))).toBe("#/cpu");
    expect(parseRoute("#/cpu")).toEqual({ screen: "programs", program: undefined });
    expect(routeFor(state("programs", { programId: "count/up" }))).toBe("#/cpu/count%2Fup");
    expect(parseRoute("#/cpu/count%2Fup")).toEqual({ screen: "programs", program: "count/up" });
  });

  it("routes the editor by what is open: a level, the workshop or a free build", () => {
    const level = { ...emptyProject("Level"), levelId: "nand-1" };
    expect(routeFor(state("editor", { project: level }))).toBe("#/level/nand-1");
    expect(parseRoute("#/level/nand-1")).toEqual({ screen: "level", level: "nand-1" });
    expect(parseRoute("#/level")).toEqual({ screen: "research" });

    const workshop = { ...emptyProject("Workshop"), workshop: true };
    expect(routeFor(state("editor", { project: workshop }))).toBe("#/workshop");
    expect(parseRoute("#/workshop")).toEqual({ screen: "workshop" });

    expect(routeFor(state("editor"))).toBe("#/build");
    expect(parseRoute("#/build")).toEqual({ screen: "build" });
  });

  it("round-trips through parseRoute for every routable state", () => {
    for (const s of [state("home"), state("research"), state("journey"), state("course", { courseTopic: "mux" }), state("programs", { programId: "p1" }), state("editor")]) {
      expect(parseRoute(routeFor(s))).not.toBeNull();
    }
  });

  it("ignores unknown routes and leaves shared-circuit links alone", () => {
    expect(parseRoute("#/nowhere")).toBeNull();
    expect(parseRoute("#/Map")).toBeNull();
    expect(parseRoute("")).toBeNull();
    expect(parseRoute("#")).toBeNull();
    expect(parseRoute("#c=eyJwYXJ0cyI6W119")).toBeNull();
    expect(parseRoute("#c=/map")).toBeNull();
  });
});
