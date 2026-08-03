import { describe, expect, it } from "vitest";
import { AgentRuntime } from "./runtime";
import { AGENT_PALETTE, parseToolCall } from "./tools";

describe("typed tools", () => {
  it("parses place_component", () => {
    const call = parseToolCall({
      name: "place_component",
      args: { typeId: "C-AND", x: 1, y: 2 },
    });
    expect(call.name).toBe("place_component");
  });

  it("builder can place; reviewer cannot", () => {
    const builder = new AgentRuntime("builder");
    const id = builder.execute({
      name: "place_component",
      args: { typeId: "C-NOT", x: 0, y: 0 },
    }) as { id: string };
    expect(id.id).toMatch(/^cs_/);

    const reviewer = new AgentRuntime("reviewer");
    expect(() =>
      reviewer.execute({
        name: "place_component",
        args: { typeId: "C-NOT", x: 0, y: 0 },
      }),
    ).toThrow(/permission denied/);
  });

  it("LLM loop: describe_goal → palette → place IO+gate → self_check", () => {
    const agent = new AgentRuntime("builder");
    const g = agent.execute({
      name: "describe_goal",
      args: {
        missionId: "sf.and",
        goal: "Y = A AND B",
        inputs: ["A", "B"],
        outputs: ["Y"],
      },
    }) as { ok: boolean; hint: string };
    expect(g.ok).toBe(true);
    expect(g.hint).toMatch(/list_palette/);

    const pal = agent.execute({
      name: "list_palette",
      args: { family: "gate" },
    }) as { palette: { typeId: string }[]; families: string[] };
    expect(pal.palette.some((p) => p.typeId === "C-AND")).toBe(true);
    expect(pal.families).toContain("gate");
    expect(AGENT_PALETTE.length).toBeGreaterThanOrEqual(10);

    agent.execute({
      name: "place_component",
      args: { typeId: "C-INPUT", x: 0, y: 0, label: "A" },
    });
    agent.execute({
      name: "place_component",
      args: { typeId: "C-INPUT", x: 0, y: 40, label: "B" },
    });
    agent.execute({
      name: "place_component",
      args: { typeId: "C-AND", x: 80, y: 20 },
    });
    agent.execute({
      name: "place_component",
      args: { typeId: "C-LED", x: 160, y: 20, label: "Y" },
    });
    agent.execute({
      name: "connect_pins",
      args: { from: "A", to: "AND.A" },
    });

    const check = agent.execute({
      name: "run_self_check",
      args: {
        expect: [
          { pin: "Y", level: "0" },
          { pin: "Y", level: "1" },
        ],
        note: "AND smoke",
      },
    }) as { ok: boolean; issues: string[]; expectRecorded: number };
    expect(check.ok, check.issues?.join(",")).toBe(true);
    expect(check.expectRecorded).toBe(2);

    const empty = new AgentRuntime("builder");
    const bad = empty.execute({ name: "run_self_check", args: {} }) as {
      ok: boolean;
      issues: string[];
    };
    expect(bad.ok).toBe(false);
    expect(bad.issues.length).toBeGreaterThan(0);
  });
});
