import { Route, Router } from "@solidjs/router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createClassroomProject, INTRO_ASSIGNMENT } from "../lib/classroomAssignment";
import { saveProject } from "../lib/projectStore";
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
  it("renders a build/test/submit path instead of a random practice prompt", () => {
    const onOpenStarter = vi.fn();
    rendered = renderSolid(() => (
      <Router><Route path="/" component={() => <ClassroomAssignmentWorkspace artifact={INTRO_ASSIGNMENT} locale="en" projectId={null} onOpenStarter={onOpenStarter} />} /></Router>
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
    const project = { ...createClassroomProject(INTRO_ASSIGNMENT), id: "classroom-rendered" as never };
    saveProject(project);
    rendered = renderSolid(() => (
      <Router><Route path="/" component={() => <ClassroomAssignmentWorkspace artifact={INTRO_ASSIGNMENT} locale="en" projectId={project.id} onOpenStarter={() => undefined} />} /></Router>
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
      <Router><Route path="/" component={() => <ClassroomAssignmentWorkspace artifact={INTRO_ASSIGNMENT} locale="en" projectId={project.id} onOpenStarter={() => undefined} />} /></Router>
    ));
    const surface = rendered.container;
    expect(surface.querySelector("[data-classroom-empty]")).toBeTruthy();
    expect(surface.querySelector("[data-classroom-project]")).toBeNull();
    expect(surface.querySelector("[data-run-assignment-tests]")).toBeNull();
  });
});
