import type { Part } from "../model/types";
import { SIMULATOR_VERSION } from "../grading/signals";
import { address, assemble, kits, loadProgram, newPath } from "./hardware";
import { firmware, makeExaminer, patchLead } from "./checks";
import { isStage, stages, type PathProject, type Stage } from "./path";
import { buildWide, checkWide, readProcessorLab } from "./wide";
import { readFeedback } from "./feedback";

export const COMPUTER_TEST_VERSION = "computer-path-v1";
export const MAX_EVIDENCE_BYTES = 500_000;

export function evidence(p: PathProject) {
  const checks = makeExaminer()(p);
  return {
    format: "bitloom-computer-1",
    engine: SIMULATOR_VERSION,
    tests: COMPUTER_TEST_VERSION,
    createdAt: new Date().toISOString(),
    project: p,
    checks: Array.from(checks, ([id, check]) => ({
      id,
      passed: check.right,
      total: check.rows.length,
      mismatch: check.rows[check.first] ?? null,
      trace: check.rows[0]?.instruction === undefined ? undefined : check.rows,
    })),
  };
}

// Rebuild from allowed kit pins. Never compile arbitrary imported components,
// trust submitted marks, or replace the teacher's own progress during review.
export function reviewEvidence(text: string) {
  if (text.length > MAX_EVIDENCE_BYTES) throw Error("size");
  const file = JSON.parse(text);
  if (
    file?.format !== "bitloom-computer-1" ||
    file.tests !== COMPUTER_TEST_VERSION ||
    typeof file.engine !== "string" ||
    !file.engine ||
    file.engine.length > 128
  )
    throw Error("format");
  const { circuits, main, computerPath: journal } = file.project;
  if (
    journal.version !== 1 ||
    !isStage(main) ||
    typeof journal.program !== "string" ||
    journal.program.length > 1000
  )
    throw Error("version");
  let p = newPath();
  for (const id of stages) {
    const candidate = circuits[id];
    const { circuit, leads } = kits[id];
    // Reject a changed kit instead of silently grading a different device.
    if (
      candidate?.id !== id ||
      !Array.isArray(candidate?.parts) ||
      candidate.parts.length !== circuit.parts.length
    )
      throw Error("kit");
    for (const part of circuit.parts) {
      const item = candidate.parts.find((q: Part) => q?.id === part.id);
      if (!item || item.kind !== part.kind || item.label !== part.label || !item.props)
        throw Error("component");
      const props = Object.keys(part.props);
      if (
        Object.keys(item.props).length !== props.length ||
        props.some(
          (key) => !(part.kind === "rom" && key === "data") && item.props[key] !== part.props[key],
        )
      )
        throw Error("properties");
    }
    if (
      !Array.isArray(candidate?.wires) ||
      candidate.wires.length > circuit.wires.length + leads.length
    )
      throw Error("wiring");
    p = { ...p, main: id, circuits: { ...p.circuits, [id]: circuit } };
    const fixed = new Set(circuit.wires.map((w) => address(w.from) + ">" + address(w.to)));
    const seen = new Set<string>();
    for (const w of candidate.wires) {
      for (const end of [w.from, w.to]) {
        if (
          ![end?.part, end?.pin].every((v) => typeof v === "string" && v.length && !v.includes("."))
        )
          throw Error("endpoint");
      }
      const a = address(w.from),
        b = address(w.to);
      if (seen.has(b)) throw Error("driver");
      seen.add(b);
      if (fixed.delete(a + ">" + b)) continue;
      const updated = patchLead(p, id, a, b);
      if (
        updated.project === p ||
        !updated.project.circuits[id]!.wires.some(
          (wire) => address(wire.from) === a && address(wire.to) === b,
        )
      )
        throw Error("pin");
      p = updated.project;
    }
    if (fixed.size) throw Error("harness");
    if (id === "computer") {
      const encoded = candidate.parts.find((part: { id: string }) => part?.id === "rom")?.props
        .data;
      if (typeof encoded !== "string" || !/^[01][0-9a-f]( [01][0-9a-f]){7}$/.test(encoded))
        throw Error("program");
      p = loadProgram(p, encoded);
    }
    if (id === main) break;
  }
  const hints: Partial<Record<Stage, number>> = {};
  for (const id of stages) {
    const count = journal.hints?.[id];
    if (Number.isSafeInteger(count) && count > 0) hints[id] = count;
  }
  p.computerPath = {
    version: 1,
    current: isStage(journal.current) && p.circuits[journal.current] ? journal.current : main,
    program: journal.program,
    hints,
    prediction: ["00", "01", "10", "11"].includes(journal.prediction)
      ? journal.prediction
      : undefined,
    observed: journal.observed === true,
    identified: journal.identified === true,
    flag: ["overflow", "carry", "both", "neither"].includes(journal.flag)
      ? journal.flag
      : undefined,
    halfExplanation:
      typeof journal.halfExplanation === "string"
        ? journal.halfExplanation.slice(0, 1000)
        : undefined,
    explanation: typeof journal.explanation === "string" ? journal.explanation.slice(0, 1000) : "",
  };
  const checks = makeExaminer()(p);
  let advisory;
  if (journal.processor !== undefined) {
    if (main !== "computer") throw Error("processor prerequisite");
    const lab = readProcessorLab(journal.processor);
    p.computerPath.processor = lab;
    const { pass, passed, total } = checkWide(buildWide(p, lab.chain));
    advisory = { adder32: { pass, passed, total } };
  }
  if (journal.feedback !== undefined) p.computerPath.feedback = readFeedback(p, journal.feedback);
  return {
    project: p,
    advisory,
    checks,
    submittedEngine: file.engine as string,
    sameEngine: file.engine === SIMULATOR_VERSION,
    draft: main === "computer" && assemble(journal.program).data !== firmware(p),
  };
}
