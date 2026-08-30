import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { recordRetrievalSession } from "../lib/retrievalProgress";
import { AssessmentResultNext } from "./AssessmentResultNext";
import type { AssessmentResultViewProps } from "./AssessmentResultView";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

const DAY = 24 * 60 * 60 * 1000;
const T0 = new Date("2026-08-29T12:00:00.000Z");
const OK = { id: "q1", ok: true, score: 1 };
const BAD = { id: "q1", ok: false, score: 0 };
const ITEMS = [
  { id: "q1", domainId: "boolean_algebra" },
  { id: "q2", domainId: "boolean_algebra" },
] as const;

const BASE_PROPS: AssessmentResultViewProps = {
  locale: "en",
  mode: "practice",
  examSummary: null,
  pathAchToast: null,
  results: [],
  items: ITEMS,
  onRetry: () => {},
  onNewForm: () => {},
};

function nextReviewLine(): HTMLElement | null | undefined {
  return rendered?.container.querySelector("[data-exam-next-review]");
}

beforeEach(() => localStorage.clear());

function record(results: readonly { id: string; ok: boolean }[], at: Date) {
  recordRetrievalSession(ITEMS, results, at, localStorage);
}

describe("AssessmentResultNext spaced-retrieval line", () => {
  it("renders the durable next review after two completed sessions", () => {
    record([OK], T0);
    const secondSessionAt = new Date(T0.getTime() + DAY);
    record([OK], secondSessionAt);
    rendered = renderSolid(() => <AssessmentResultNext {...BASE_PROPS} results={[OK, OK]} />);
    const line = nextReviewLine();
    expect(line).not.toBeNull();
    expect(line?.textContent).toContain("Next review:");
    expect(line?.textContent).toContain("(3d)");
    expect(line?.textContent).toContain(
      new Date(secondSessionAt.getTime() + 3 * DAY).toLocaleDateString("en"),
    );
  });

  it("drops back to the 1d rung when a later session fails", () => {
    record([OK], T0);
    record([OK], new Date(T0.getTime() + DAY));
    record([BAD], new Date(T0.getTime() + 2 * DAY));
    rendered = renderSolid(() => <AssessmentResultNext {...BASE_PROPS} results={[BAD]} />);
    expect(nextReviewLine()?.textContent).toContain("(1d)");
  });

  it("shows no line before anything is graded", () => {
    rendered = renderSolid(() => <AssessmentResultNext {...BASE_PROPS} results={[]} />);
    expect(nextReviewLine()).toBeNull();
  });

  it("localizes the line for pt-BR", () => {
    record([OK], T0);
    record([OK], new Date(T0.getTime() + DAY));
    const thirdSessionAt = new Date(T0.getTime() + 2 * DAY);
    record([OK], thirdSessionAt);
    rendered = renderSolid(() => (
      <AssessmentResultNext {...BASE_PROPS} locale="pt-BR" results={[OK, OK, OK]} />
    ));
    const line = nextReviewLine();
    expect(line?.textContent).toContain("Próxima revisão:");
    expect(line?.textContent).toContain("(7d)");
    expect(line?.textContent).toContain(
      new Date(thirdSessionAt.getTime() + 7 * DAY).toLocaleDateString("pt-BR"),
    );
  });
});
