import type { CohortRequest, CohortRow } from "./cohort";
import { reviewEvidence } from "./evidence";
import { assessForwarding } from "./forwardAssessment";
import { FORWARD_CRITERIA } from "./forwarding";
import { stages } from "./path";
import { stageStatus } from "./rubric";

async function fingerprint(bytes: ArrayBuffer) {
  try {
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    // A school may serve the app from an origin without Web Crypto.
    return null;
  }
}

/** Each file is independent. Only send the rubric and warnings to the table.
 * Opening a row for detailed review replays the original file on demand. */
export async function checkCohortFile(request: CohortRequest): Promise<CohortRow> {
  const row: CohortRow = {
    index: request.index,
    fileName: request.fileName,
    digest: null,
    error: null,
    outcomes: [],
    submittedEngine: null,
    sameEngine: false,
    draft: false,
    adder: "absent",
    hasResponse: false,
  };
  if ("error" in request) return { ...row, error: request.error };
  const { bytes } = request;
  row.digest = await fingerprint(bytes);
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    const review = reviewEvidence(text);
    if (review.project.computerPath.processor?.forwarding) {
      if (request.forwarding) {
        const grade = assessForwarding(review);
        row.forwarding = FORWARD_CRITERIA.map(({ id }) => {
          const criterion = grade.results.find((item) => item.id === id);
          if (!criterion) throw Error("Incomplete rubric");
          return criterion.passed;
        });
      } else row.forwarding = "available";
    }
    return {
      ...row,
      outcomes: stages.map((id) => stageStatus(id, review.checks.get(id), review.draft)),
      submittedEngine: review.submittedEngine,
      sameEngine: review.sameEngine,
      draft: review.draft,
      adder: !review.advisory ? "absent" : review.advisory.adder32.pass ? "pass" : "fail",
      hasResponse: !!review.project.computerPath.feedback?.response.trim(),
    };
  } catch {
    return { ...row, error: "invalid" };
  }
}
