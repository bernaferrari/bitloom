import { afterEach, describe, expect, it } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { AssessmentResultNext } from "./AssessmentResultNext";
import type { AssessmentResultViewProps } from "./AssessmentResultView";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

const DAY = 24 * 60 * 60 * 1000;
const OK = { id: "q1", ok: true, score: 1 };
const BAD = { id: "q2", ok: false, score: 0 };

const BASE_PROPS: AssessmentResultViewProps = {
  locale: "en",
  mode: "practice",
  examSummary: null,
  pathAchToast: null,
  results: [],
  items: [],
  onRetry: () => {},
  onNewForm: () => {},
};

function nextReviewLine(): HTMLElement | null | undefined {
  return rendered?.container.querySelector("[data-exam-next-review]");
}

describe("AssessmentResultNext spaced-retrieval line", () => {
  it("renders the next review from the graded rows' pass streak", () => {
    rendered = renderSolid(() => (
      <AssessmentResultNext {...BASE_PROPS} results={[OK, OK]} />
    ));
    const line = nextReviewLine();
    expect(line).not.toBeNull();
    expect(line?.textContent).toContain("Next review:");
    expect(line?.textContent).toContain("(3d)");
    expect(line?.textContent).toContain(new Date(Date.now() + 3 * DAY).toLocaleDateString("en"));
  });

  it("drops back to the 1d rung when the session ends on a fail", () => {
    rendered = renderSolid(() => (
      <AssessmentResultNext {...BASE_PROPS} results={[OK, OK, BAD]} />
    ));
    expect(nextReviewLine()?.textContent).toContain("(1d)");
  });

  it("shows no line before anything is graded", () => {
    rendered = renderSolid(() => <AssessmentResultNext {...BASE_PROPS} results={[]} />);
    expect(nextReviewLine()).toBeNull();
  });

  it("localizes the line for pt-BR", () => {
    rendered = renderSolid(() => (
      <AssessmentResultNext
        {...BASE_PROPS}
        locale="pt-BR"
        results={[OK, OK, OK]}
      />
    ));
    const line = nextReviewLine();
    expect(line?.textContent).toContain("Próxima revisão:");
    expect(line?.textContent).toContain("(7d)");
    expect(line?.textContent).toContain(
      new Date(Date.now() + 7 * DAY).toLocaleDateString("pt-BR"),
    );
  });
});
