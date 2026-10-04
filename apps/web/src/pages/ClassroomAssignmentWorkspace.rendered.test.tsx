import { Route, Router } from "@solidjs/router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createClassroomProject, INTRO_ASSIGNMENT } from "../lib/classroomAssignment";
import { saveProject } from "../lib/projectStore";
import * as projectStore from "../lib/projectStore";
import * as submission from "../lib/classroomSubmission";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { ClassroomAssignmentWorkspace } from "./ClassroomAssignmentWorkspace";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("ClassroomAssignmentWorkspace", () => {
  it("retains explanation edits after a save failure and clears the stale error when retrying", () => {
    const artifact = {
      ...INTRO_ASSIGNMENT,
      submission: {
        ...INTRO_ASSIGNMENT.submission,
        requiredEvidence: ["project", "test-results", "explanation"] as const,
      },
    };
    const project = createClassroomProject(artifact);
    saveProject(project);
    vi.spyOn(projectStore, "saveProject").mockImplementationOnce(() => {
      throw new Error("Quota");
    });
    rendered = renderSolid(() => (
      <Router>
        <Route
          path="/"
          component={() => (
            <ClassroomAssignmentWorkspace
              artifact={artifact}
              locale="en"
              projectId={project.id}
              onOpenStarter={() => undefined}
            />
          )}
        />
      </Router>
    ));
    const input = rendered.container.querySelector<HTMLTextAreaElement>("textarea")!;
    input.value = "My explanation";
    input.dispatchEvent(new InputEvent("input", { bubbles: true }));
    expect(input.value).toBe("My explanation");
    expect(rendered.container.querySelector("[role='alert']")?.textContent).toContain(
      "Could not save your evidence",
    );
    expect(
      rendered.container.querySelector<HTMLButtonElement>("[data-submit-assignment]")?.disabled,
    ).toBe(true);
    input.value = "My explanation, saved again";
    input.dispatchEvent(new InputEvent("input", { bubbles: true }));
    expect(input.value).toBe("My explanation, saved again");
    expect(rendered.container.querySelector("[role='alert']")).toBeNull();
  });

  it("renders a build/test/submit path instead of a random practice prompt", () => {
    const onOpenStarter = vi.fn();
    rendered = renderSolid(() => (
      <Router>
        <Route
          path="/"
          component={() => (
            <ClassroomAssignmentWorkspace
              artifact={INTRO_ASSIGNMENT}
              locale="en"
              projectId={null}
              onOpenStarter={onOpenStarter}
            />
          )}
        />
      </Router>
    ));
    const surface = rendered.container;
    expect(surface.querySelector("[data-classroom-workspace]")).toBeTruthy();
    expect(surface.querySelectorAll("[data-classroom-step]")).toHaveLength(3);
    expect(surface.querySelector("[data-open-assignment-starter]")).toBeTruthy();
    expect(surface.querySelector("[data-assessment-prompt]")).toBeNull();
    expect(surface.textContent).not.toMatch(/Practice check|15-minute practice/i);
    surface.querySelector<HTMLButtonElement>("[data-open-assignment-starter]")?.click();
    expect(onOpenStarter).toHaveBeenCalledOnce();
  });

  it("runs visible tests from the saved project and keeps hidden refs out of the UI", async () => {
    const project = {
      ...createClassroomProject(INTRO_ASSIGNMENT),
      id: "classroom-rendered" as never,
    };
    saveProject(project);
    rendered = renderSolid(() => (
      <Router>
        <Route
          path="/"
          component={() => (
            <ClassroomAssignmentWorkspace
              artifact={INTRO_ASSIGNMENT}
              locale="en"
              projectId={project.id}
              onOpenStarter={() => undefined}
            />
          )}
        />
      </Router>
    ));
    const surface = rendered.container;
    surface.querySelector<HTMLButtonElement>("[data-run-assignment-tests]")?.click();
    await Promise.resolve();
    expect(surface.querySelector("[data-classroom-test-run]")).toBeTruthy();
    expect(surface.querySelector("[data-classroom-status]")?.textContent).toMatch(
      /circuit needs a fix.*project has no valid circuit/i,
    );
    expect(surface.textContent).not.toContain("hidden:intro-inverter:1");
  });

  it("does not load a project belonging to another assignment", () => {
    const otherAssignment = { ...INTRO_ASSIGNMENT, id: "other-assignment" };
    const project = createClassroomProject(otherAssignment);
    saveProject(project);
    rendered = renderSolid(() => (
      <Router>
        <Route
          path="/"
          component={() => (
            <ClassroomAssignmentWorkspace
              artifact={INTRO_ASSIGNMENT}
              locale="en"
              projectId={project.id}
              onOpenStarter={() => undefined}
            />
          )}
        />
      </Router>
    ));
    const surface = rendered.container;
    expect(surface.querySelector("[data-classroom-empty]")).toBeTruthy();
    expect(surface.querySelector("[data-classroom-project]")).toBeNull();
    expect(surface.querySelector("[data-run-assignment-tests]")).toBeNull();
  });

  it("explains why submission is disabled and focuses failed test feedback", async () => {
    const project = createClassroomProject(INTRO_ASSIGNMENT);
    saveProject(project);
    rendered = renderSolid(() => (
      <Router>
        <Route
          path="/"
          component={() => (
            <ClassroomAssignmentWorkspace
              artifact={INTRO_ASSIGNMENT}
              locale="en"
              projectId={project.id}
              onOpenStarter={() => undefined}
            />
          )}
        />
      </Router>
    ));
    const surface = rendered.container;
    expect(surface.querySelector("[data-classroom-next-step]")?.textContent).toContain(
      "run the visible tests",
    );
    expect(surface.querySelector<HTMLButtonElement>("[data-submit-assignment]")?.disabled).toBe(
      true,
    );
    expect(
      surface.querySelector("[data-submit-assignment]")?.getAttribute("aria-describedby"),
    ).toBe("classroom-next-step");
    surface.querySelector<HTMLButtonElement>("[data-run-assignment-tests]")?.click();
    await vi.waitFor(() => {
      const feedback = surface.querySelector("[data-classroom-status]");
      expect(feedback?.getAttribute("role")).toBe("alert");
      expect(document.activeElement).toBe(feedback);
    });
  });

  it("makes a test infrastructure failure recoverable without leaving controls busy", async () => {
    const project = createClassroomProject(INTRO_ASSIGNMENT);
    saveProject(project);
    vi.spyOn(submission, "runAssignmentTests").mockRejectedValueOnce(new Error("Unavailable"));
    rendered = renderSolid(() => (
      <Router>
        <Route
          path="/"
          component={() => (
            <ClassroomAssignmentWorkspace
              artifact={INTRO_ASSIGNMENT}
              locale="en"
              projectId={project.id}
              onOpenStarter={() => undefined}
            />
          )}
        />
      </Router>
    ));
    const surface = rendered.container;
    surface.querySelector<HTMLButtonElement>("[data-run-assignment-tests]")?.click();
    await vi.waitFor(() =>
      expect(surface.querySelector("[data-classroom-status]")?.textContent).toContain(
        "Could not check this project",
      ),
    );
    expect(surface.querySelector<HTMLButtonElement>("[data-run-assignment-tests]")?.disabled).toBe(
      false,
    );
    expect(surface.querySelector("[data-classroom-status]")?.textContent).toContain(
      "Try the visible tests again",
    );
    expect(surface.querySelector<HTMLButtonElement>("[data-submit-assignment]")?.disabled).toBe(
      true,
    );
  });

  it("keeps a submitted explanation read-only and honors the attempt limit", () => {
    const artifact = {
      ...INTRO_ASSIGNMENT,
      submission: {
        ...INTRO_ASSIGNMENT.submission,
        requiredEvidence: ["project", "test-results", "explanation"] as const,
      },
    };
    let project = createClassroomProject(artifact);
    project = submission.persistClassroomSubmissionState(project, {
      ...submission.classroomSubmissionState(project, artifact.id),
      explanation: "My submitted design",
      status: "submitted",
      attempts: artifact.submission.maxAttempts,
    });
    saveProject(project);
    rendered = renderSolid(() => (
      <Router>
        <Route
          path="/"
          component={() => (
            <ClassroomAssignmentWorkspace
              artifact={artifact}
              locale="en"
              projectId={project.id}
              onOpenStarter={() => undefined}
            />
          )}
        />
      </Router>
    ));
    expect(rendered.container.querySelector<HTMLTextAreaElement>("textarea")?.readOnly).toBe(true);
    expect(
      rendered.container.querySelector<HTMLButtonElement>("[data-submit-assignment]")?.disabled,
    ).toBe(true);
    expect(rendered.container.querySelector("[data-classroom-next-step]")?.textContent).toContain(
      "Assignment submitted locally",
    );
  });
});
