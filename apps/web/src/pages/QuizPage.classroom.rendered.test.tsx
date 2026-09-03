import { Route, Router } from "@solidjs/router";
import { afterEach, describe, expect, it } from "vitest";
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
});
