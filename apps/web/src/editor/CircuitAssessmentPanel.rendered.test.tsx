import { afterEach, describe, expect, it, vi } from "vitest";
import { assessmentById } from "../lib/learningEvidence";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { CircuitAssessmentLauncher } from "./CircuitAssessmentLauncher";
import { CircuitAssessmentPanel } from "./CircuitAssessmentPanel";

let rendered: RenderedSolid | undefined;
afterEach(() => rendered?.dispose());

describe("CircuitAssessmentPanel", () => {
  it("submits a fresh board without rendering held-out rows", () => {
    const assessment = assessmentById("logic-and-v1")!;
    const submit = vi.fn();
    rendered = renderSolid(() => (
      <CircuitAssessmentPanel
        locale="en"
        assessment={assessment}
        result={null}
        onSubmit={submit}
        onRetry={vi.fn()}
      />
    ));
    expect(rendered.container.textContent).not.toContain(JSON.stringify(assessment.rows[0]));
    expect(rendered.container.textContent).toContain(
      "Build the circuit from the goal below. Submit when you are ready to check it.",
    );
    expect(rendered.container.textContent).not.toMatch(/reserved grading|logic-and-v1|· v1/i);
    expect(rendered.container.querySelector(".cs-assessment-card")).not.toBeNull();
    expect(
      rendered.container.querySelectorAll("[data-circuit-assessment-panel] button"),
    ).toHaveLength(1);
    rendered.container
      .querySelector<HTMLButtonElement>("[data-circuit-assessment-submit]")
      ?.click();
    expect(submit).toHaveBeenCalledOnce();
  });

  it("withholds rows, submits the board, and offers retry after a result", () => {
    const assessment = assessmentById("logic-inverter-v1")!;
    const submit = vi.fn();
    const retry = vi.fn();
    rendered = renderSolid(() => (
      <CircuitAssessmentPanel
        locale="en"
        assessment={assessment}
        result={{
          assessmentId: assessment.id,
          projectId: "p1",
          ok: false,
          passed: 1,
          total: 2,
          message: "Keep debugging",
          attempts: 1,
          updatedAt: "2026-08-29T12:00:00.000Z",
        }}
        onSubmit={submit}
        onRetry={retry}
      />
    ));

    expect(rendered.container.textContent).toContain(assessment.objective);
    expect(rendered.container.querySelector(".cs-assessment-card")).not.toBeNull();
    expect(rendered.container.textContent).not.toContain(JSON.stringify(assessment.rows[0]));
    expect(rendered.container.querySelector("[data-circuit-assessment-submit]")).toBeNull();
    rendered.container.querySelector<HTMLButtonElement>("[data-circuit-assessment-retry]")?.click();
    expect(submit).not.toHaveBeenCalled();
    expect(retry).toHaveBeenCalledOnce();
  });

  it("keeps Portuguese assessment guidance task-first and hides internal identifiers", () => {
    const assessment = assessmentById("logic-and-v1")!;
    rendered = renderSolid(() => (
      <CircuitAssessmentPanel
        locale="pt-BR"
        assessment={assessment}
        result={null}
        onSubmit={vi.fn()}
        onRetry={vi.fn()}
      />
    ));

    expect(rendered.container.textContent).toContain(
      "Monte o circuito a partir do objetivo abaixo. Envie quando estiver pronto para conferir.",
    );
    expect(rendered.container.textContent).not.toMatch(/linhas reservadas|logic-and-v1|· v1/i);
  });

  it("introduces build assessments without exposing grading or version internals", () => {
    rendered = renderSolid(() => <CircuitAssessmentLauncher locale="en" onLaunch={vi.fn()} />);

    expect(rendered.container.textContent).toContain("Choose a goal, build the circuit");
    expect(rendered.container.textContent).not.toMatch(/reserved|grading rows|logic-and-v1|· v\d/i);
    expect(
      rendered.container.querySelectorAll("[data-circuit-assessment-launch]").length,
    ).toBeGreaterThan(0);
  });
});
