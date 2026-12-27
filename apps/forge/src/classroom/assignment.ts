import type { Project } from "../model/types";
import type { BoardPayload } from "../net/api";
import {
  boundaryOf,
  grade,
  specFromBoard,
  type GradeResult,
  type SpecRefusal,
  type TestSpec,
} from "./gradeCore";
import { parseVectors } from "./vectors";

type Prepared =
  | { ok: true; spec: TestSpec; starter: BoardPayload; locked: string[] }
  | { ok: false; reason: SpecRefusal | "missingExpectation" }
  | { ok: false; reason: "invalidVectors"; line: number }
  | { ok: false; reason: "referenceFailed"; result: GradeResult };

/** The reference solution and imported vectors never become part of the starter.
 * Check custom output values against the same named board that defines its pins. */
export function prepareAssignment(project: Project, vectors: string): Prepared {
  const prepared = specFromBoard(project);
  if (!prepared.ok) return prepared;
  let spec = prepared.spec;
  if (vectors.trim()) {
    const parsed = parseVectors(vectors, spec);
    if (!parsed.ok) return { ok: false, reason: "invalidVectors", line: parsed.error.line || 1 };
    if (
      parsed.spec.tests.some((test) => Object.values(test.expect).every((value) => value == null))
    )
      return { ok: false, reason: "missingExpectation" };
    const result = grade(prepared.project, parsed.spec);
    if (result.score !== result.maxScore) return { ok: false, reason: "referenceFailed", result };
    spec = parsed.spec;
  }
  const { inputs, outputs } = boundaryOf(prepared.project);
  const parts = [...inputs, ...outputs].map((pin) => ({ ...pin, locked: true }));
  const { id, name } = prepared.project.circuits[prepared.project.main]!;
  const starter = { root: id, circuits: { [id]: { id, name, parts, wires: [], notes: [] } } };
  return { ok: true, starter, spec, locked: parts.map((pin) => pin.id) };
}
