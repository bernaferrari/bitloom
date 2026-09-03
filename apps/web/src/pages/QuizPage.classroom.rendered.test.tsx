import { Route, Router } from "@solidjs/router";
import { afterEach, describe, expect, it } from "vitest";
import { createClassroomProject, INTRO_ASSIGNMENT } from "../lib/classroomAssignment";
import { saveProject } from "../lib/projectStore";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { QuizPage } from "./QuizPage";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  window.history.pushState({}, "", "/");
  localStorage.clear();
});

describe("QuizPage classroom route", () => {
  it("uses the assignment workflow when the classroom assignment is selected", () => {
    window.history.pushState({}, "", "/quiz?mode=practice&experience=classroom&assignment=intro-inverter-v1");
    rendered = renderSolid(() => <Router><Route path="/quiz" component={QuizPage} /></Router>);
    expect(rendered.container.querySelector("[data-quiz-page]")?.getAttribute("data-assignment-id")).toBe("intro-inverter-v1");
    expect(rendered.container.querySelector("[data-classroom-workspace]")).toBeTruthy();
    expect(rendered.container.querySelector("[data-assessment-prompt]")).toBeNull();
    expect(rendered.container.querySelector("[data-quiz-mode-tip]")?.textContent).toContain("Classroom");
  });

  it("does not select an explicitly requested project from another assignment", () => {
    const otherProject = createClassroomProject({ ...INTRO_ASSIGNMENT, id: "other-assignment" });
    saveProject(otherProject);
    window.history.pushState(
      {},
      "",
      `/quiz?experience=classroom&assignment=${INTRO_ASSIGNMENT.id}&project=${otherProject.id}`,
    );
    rendered = renderSolid(() => <Router><Route path="/quiz" component={QuizPage} /></Router>);
    expect(rendered.container.querySelector("[data-classroom-empty]")).toBeTruthy();
    expect(rendered.container.querySelector("[data-classroom-project]")).toBeNull();
  });
});
