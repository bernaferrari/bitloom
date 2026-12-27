import { expect, it } from "vitest";
import { fullAdder } from "../grading/fixtures";
import { prepareAssignment } from "./assignment";

it("keeps only locked boundary parts in a starter with custom vectors", () => {
  const reference = fullAdder();
  const draft = prepareAssignment(reference, "A B Cin | S Cout\n1 0 1 | 0 1\n1 1 1 | 1 x");
  if (!draft.ok) throw new Error(draft.reason);
  expect(draft.spec.tests).toHaveLength(2);
  const { root, circuits } = draft.starter;
  expect(Object.keys(circuits)).toEqual([root]);
  expect(circuits[root]!.parts.every((p) => p.locked)).toBe(true);
  expect(draft.locked).toEqual(["a", "b", "cin", "s", "cout"]);
  expect(circuits[root]!.wires).toEqual([]);
  expect(reference.circuits[root]!.wires.length).toBeGreaterThan(0);
});

it("stops publication before broken, vacuous or mismatched vectors reach students", () => {
  const reference = fullAdder();
  expect(prepareAssignment(reference, "A B Cin | S Cout\n0 0")).toMatchObject({
    ok: false,
    reason: "invalidVectors",
    line: 2,
  });
  expect(prepareAssignment(reference, "A B Cin | S Cout\n0 0 0 | x x")).toMatchObject({
    ok: false,
    reason: "missingExpectation",
  });
  expect(prepareAssignment(reference, "A B Cin | S Cout\n0 0 0 | 1 1")).toMatchObject({
    ok: false,
    reason: "referenceFailed",
    result: { score: 0 },
  });
  expect(prepareAssignment(reference, "A B Cin | S[4] Cout\n0 0 0 | 0 0")).toMatchObject({
    ok: false,
    reason: "referenceFailed",
    result: { error: "pin_mismatch" },
  });
});
