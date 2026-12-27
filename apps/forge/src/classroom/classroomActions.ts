import type { Locale } from "../i18n";
import type { Project } from "../model/types";
import type * as api from "../net/api";
import type { ClassroomText } from "./classroomCopy";
import type { GradeResult } from "./gradeCore";

/** The panel serializes requests and announces their results in one live region. */
export interface ClassroomActions {
  t: ClassroomText;
  locale: Locale;
  busy: boolean;
  act(work: () => Promise<void>): Promise<void>;
  data<T>(result: api.ApiResult<T>): T;
  setMessage(value: string): void;
}

export const projectFrom = (board: api.BoardPayload, name: string): Project => ({
  id: `assignment-${crypto.randomUUID()}`,
  main: board.root,
  circuits: board.circuits,
  name,
  updatedAt: Date.now(),
});

export function failure(error: api.ApiError | api.ApiOffline, t: ClassroomText) {
  if (error.offline) return t("offline");
  if (error.error === "grader_required") return t("unavailable");
  if (error.error === "due_after_retention") return t("beforeDeletion");
  if (error.error === "grade_budget") return t("budget");
  if (error.error === "school_login_required") return t("login");
  if (error.error === "revoked_owner") return t("revoked");
  if (error.status === 404) return t("notFound");
  return t("serverError", { code: error.error });
}

export function submissionStatus(submission: api.MySubmission, t: ClassroomText) {
  if (submission.resultHidden) return t("hidden");
  if (!submission.result) return t("noScore");
  if (submission.result.error === "budget") return t("budget");
  const { score, maxScore } = submission.result;
  return `${t(submission.verified ? "serverChecked" : "unverified")}: ${score}/${maxScore}.`;
}

export function checkStatus(result: GradeResult, t: ClassroomText) {
  if (result.error === "pin_mismatch") return t("pinMismatch");
  if (result.error === "clocked" || result.error === "feedback" || result.error === "budget")
    return t(result.error);
  if (result.error === "too_big") return t("tooBig");
  if (result.error) return t("checkError");
  if (result.lockedBroken?.length)
    return t("restoreLocked", { parts: result.lockedBroken.join(", ") });
  const failures = result.tests
    .filter((test) => !test.pass)
    .slice(0, 3)
    .map((test) => {
      const mismatches = Object.entries(test.expect)
        .filter(([label, expected]) => expected !== null && test.got[label] !== expected)
        .map(([label, expected]) => {
          const actual = test.got[label];
          return t("mismatch", {
            label,
            expected: expected!,
            actual: actual === "X" || actual === undefined ? t("unknown") : actual,
          });
        });
      return `${test.name} → ${mismatches.join(", ")}.`;
    });
  return [t("passed", { score: result.score, total: result.maxScore }), ...failures].join(" ");
}

export const assignmentLink = (value: string) => {
  const url = new URL(location.href);
  url.searchParams.set("assignment", value);
  url.hash = "#/teach";
  return url.href;
};
