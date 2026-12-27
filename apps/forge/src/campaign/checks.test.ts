import { clearsWireBody } from "../model/feedbackRoute";
import { layout } from "./diagram";
import { describe, expect, it } from "vitest";
import {
  address,
  assemble,
  changeCircuit,
  instances,
  kits,
  loadProgram,
  newPath,
} from "./hardware";
import { advance, earnedChips, makeExaminer, patchLead, vectors } from "./checks";
import { stages } from "./path";

function play() {
  const examine = makeExaminer();
  let p = newPath();
  p.computerPath = {
    ...p.computerPath,
    observed: true,
    identified: true,
    prediction: "10",
    flag: "overflow",
    explanation: "Two positives made a negative.",
  };
  for (const id of stages) {
    expect(p.circuits[id]).toBeDefined();
    expect(advance(p, id, examine(p))).toBe(p);
    for (const w of kits[id].leads) {
      const edit = patchLead(p, id, address(w.from), address(w.to));
      expect(edit.project, id + " " + address(w.to) + " " + edit.status).not.toBe(p);
      p = edit.project;
    }
    const result = examine(p).get(id)!;
    expect(result.pass, id + JSON.stringify(result.rows[result.first]) + result.diagnostic).toBe(
      true,
    );
    p = advance(p, id, examine(p));
  }
  return p;
}

describe("one computer from the player's chips", () => {
  it("runs a program on the student's linked NAND hierarchy and survives a reload", () => {
    const p = play();
    expect(p.computerPath.finished).toBe(true);
    expect(instances(p, "not")).toBe(8);
    const reloaded = JSON.parse(JSON.stringify(p));
    const check = makeExaminer()(reloaded).get("computer")!;
    expect(check.rows.map((row) => row.got.Value)).toEqual([0, 3, 7, 6, 9, 0, 5, 7, 15]);
    expect(check.pass).toBe(true);
    const changed = loadProgram(p, assemble("ADD 15\nADD 1\nXOR 5").data!);
    expect(
      makeExaminer()(changed)
        .get("computer")!
        .rows.slice(0, 4)
        .map((row) => row.got.Value),
    ).toEqual([0, 15, 0, 5]);
  });

  it("propagates a broken first gate into the actual final program, then repairs every instance", () => {
    const p = play();
    const examine = makeExaminer();
    const before = examine(p);
    const broken = changeCircuit(p, kits.not.circuit);
    expect(broken.circuits.computer).toBe(p.circuits.computer);
    const after = examine(broken);
    expect(Object.keys(earnedChips(p, before))).toEqual(stages.slice(0, -1));
    expect(earnedChips(broken, after)).toEqual({});
    for (const id of stages) expect(after.get(id)?.pass, id).toBe(false);
    expect(after.get("computer")?.rows).not.toEqual(before.get("computer")?.rows);
    const fixed = patchLead(broken, "not", "gate.i1", "a.o").project;
    expect(examine(fixed).get("computer")?.pass).toBe(true);
    expect(examine({ ...fixed, updatedAt: 123 }).get("computer")).toBe(
      examine(fixed).get("computer"),
    );
  });

  it("checks the truth function, accepting an input swap", () => {
    let p = play();
    p = patchLead(p, "and", "b.o", "gate.i0").project;
    p = patchLead(p, "and", "a.o", "gate.i1").project;
    expect(makeExaminer()(p).get("computer")?.pass).toBe(true);
    expect(patchLead(p, "and", "invert.y", "gate.i1").status).toBe("loop");
    expect(vectors(p, "word")[113]!.expect).toEqual({ Sum: 8, Carry: 0, Overflow: 1 });
    expect(vectors(p, "word")[241]!.expect).toEqual({ Sum: 0, Carry: 1, Overflow: 0 });
    expect(assemble("ADD 1\nXOR 16").error).toBe(2);
    expect(assemble("ADD 3\n".repeat(9)).error).toBe(9);
  });
});

it("replays a portable explanation and practice program without trusting the submitted grade", async () => {
  const { evidence, reviewEvidence } = await import("./record");
  const p = play();
  const file = evidence(p);
  file.checks[0]!.passed = 0;
  const reviewed = reviewEvidence(JSON.stringify(file));
  expect(reviewed.checks.get("not")!.pass).toBe(true);
  expect(reviewed.checks.get("computer")!.pass).toBe(true);
  expect(reviewed.project.computerPath.explanation).toEqual(p.computerPath.explanation);
  const tampered = JSON.parse(JSON.stringify(file));
  tampered.project.circuits.not.parts[1].kind = "and";
  expect(() => reviewEvidence(JSON.stringify(tampered))).toThrow("component");
  tampered.project.circuits.not = kits.not.circuit;
  tampered.project.circuits.alu.parts.find(
    (part: { id: string }) => part.id === "add",
  ).props.circuit = "alu";
  expect(() => reviewEvidence(JSON.stringify(tampered))).toThrow("properties");
  file.project.circuits.not = kits.not.circuit;
  expect(reviewEvidence(JSON.stringify(file)).checks.get("computer")!.pass).toBe(false);
});

it("uses separate tracks around every card, including the accumulator's return wire", () => {
  const p = play();
  for (const id of stages) {
    for (const compact of id === "not" ? [true, false] : [false]) {
      const plan = layout(p, id, compact);
      expect(plan.routes.size).toBe(p.circuits[id]!.wires.length);
      for (const [key, route] of plan.routes) {
        expect(
          plan.obstacles.every((box) => clearsWireBody(route, box)),
          id + " " + key + " " + JSON.stringify(route),
        ).toBe(true);
        expect(
          route.every(
            (p) => p.x >= 0 && p.y >= 0 && p.x * 10 <= plan.width && p.y * 10 <= plan.height,
          ),
          id + " " + key,
        ).toBe(true);
      }
    }
  }
});
