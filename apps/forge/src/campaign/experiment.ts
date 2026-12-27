import { assembleRV } from "../game/rvProgram";
import type { Project } from "../model/types";
import { runStudentRV, studentRVSource, type StudentRVReport } from "./rvBridge";

export function storedResult(report: StudentRVReport) {
  const last = report.stores.at(-1);
  return last?.address === 32 ? last.value : null;
}

/** A program containing a constant 60 must not satisfy the loop assignment.
 * Compare assembled instructions so comments, labels and register aliases are free. */
function changedCountOnly(source: string) {
  try {
    const reference = assembleRV(studentRVSource);
    const actual = assembleRV(source);
    const count = reference.findIndex((word) => word === 0x00400113); // addi x2,x0,4
    return (
      count >= 0 &&
      actual.length === reference.length &&
      actual.every((word, i) => word === (i === count ? 0x00600113 : reference[i]))
    );
  } catch {
    return false;
  }
}

export function runComparison(wide: Project, source: string) {
  const reports = [runStudentRV(wide, source, 4), runStudentRV(wide, source, 16)] as const;
  const passed = reports.every((r) => r.passed);
  const goal =
    passed &&
    changedCountOnly(source) &&
    reports.every((r) => storedResult(r) === 60 && r.dataHits + r.dataMisses === 12) &&
    reports[0].dataMisses === 12 &&
    reports[1].dataMisses === 0;
  return { reports, passed, goal };
}
export type Comparison = ReturnType<typeof runComparison>;
