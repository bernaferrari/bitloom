import { beforeEach, describe, expect, it } from "vitest";
import { createAndSaveProject, listProjects, loadProject } from "./projectStore";

describe("projectStore", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("creates and reloads a project", () => {
    const p = createAndSaveProject("Test");
    const loaded = loadProject(p.id);
    expect(loaded?.name).toBe("Test");
    expect(listProjects()).toHaveLength(1);
  });
});
