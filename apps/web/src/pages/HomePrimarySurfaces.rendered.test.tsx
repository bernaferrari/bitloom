import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { HomeProjectLauncher } from "./HomeProjectLauncher";
import { HomeRecentProjects } from "./HomeRecentProjects";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("Home primary surfaces", () => {
  it.each([
    ["en" as const, ["Start a machine", "Open the studio", "Enter classroom"]],
    ["pt-BR" as const, ["Iniciar uma máquina", "Abrir o estúdio", "Entrar na sala de aula"]],
  ])("presents the three %s experience actions", (locale, actionLabels) => {
    const onEnterExperience = vi.fn();
    rendered = renderSolid(() => (
      <HomeProjectLauncher
        locale={locale}
        hidden={false}
        loading={false}
        recentProject={undefined}
        onContinueProject={vi.fn()}
        onOpenProjectAs={vi.fn()}
        onOpenSupport={vi.fn()}
        onEnterExperience={onEnterExperience}
      />
    ));

    const actions = [
      ...rendered.container.querySelectorAll<HTMLButtonElement>(
        "[data-experience-boundary] button",
      ),
    ];
    expect(actions.map((button) => button.textContent?.trim())).toEqual(actionLabels);
    actions.forEach((button) => button.click());
    expect(onEnterExperience.mock.calls.map(([experience]) => experience)).toEqual([
      "play",
      "studio",
      "classroom",
    ]);
  });

  it("offers a presentation-only Play and Studio handoff for an existing project", () => {
    const onOpenProjectAs = vi.fn();
    rendered = renderSolid(() => (
      <HomeProjectLauncher
        locale="en"
        hidden={false}
        loading={false}
        recentProject={{ id: "cpu", metadata: { experience: "studio" } }}
        onContinueProject={vi.fn()}
        onOpenProjectAs={onOpenProjectAs}
        onOpenSupport={vi.fn()}
        onEnterExperience={vi.fn()}
      />
    ));

    const handoff = rendered.container.querySelector<HTMLButtonElement>(
      '[data-home-open-project-as="play"]',
    );
    expect(handoff?.textContent).toContain("Open this project in Play");
    handoff?.click();
    expect(onOpenProjectAs).toHaveBeenCalledWith("cpu", "play");
  });

  it("keeps Classroom projects assignment-bound", () => {
    rendered = renderSolid(() => (
      <HomeProjectLauncher
        locale="en"
        hidden={false}
        loading={false}
        recentProject={{
          id: "assignment",
          metadata: { experience: "classroom", assignmentId: "intro-inverter-v1" },
        }}
        onContinueProject={vi.fn()}
        onOpenProjectAs={vi.fn()}
        onOpenSupport={vi.fn()}
        onEnterExperience={vi.fn()}
      />
    ));

    expect(rendered.container.querySelector("[data-home-open-project-as]")).toBeNull();
  });

  it("formats recent-project dates for the selected locale and preserves the full name", () => {
    const updatedAt = "2026-08-30T12:00:00.000Z";
    const projectName = "A deliberately long processor project name";
    rendered = renderSolid(() => (
      <HomeRecentProjects
        locale="pt-BR"
        projects={[{ id: "cpu", name: projectName, updatedAt }]}
        hidden={false}
        onRefresh={vi.fn()}
        onOpen={vi.fn()}
      />
    ));

    const name = rendered.container.querySelector<HTMLElement>(".cs-home-recent-name");
    const date = rendered.container.querySelector<HTMLTimeElement>("time.cs-home-recent-meta");
    expect(name?.title).toBe(projectName);
    expect(date?.dateTime).toBe(updatedAt);
    expect(date?.textContent?.trim()).toBe(
      new Date(updatedAt).toLocaleDateString("pt-BR", { month: "short", day: "numeric" }),
    );
  });
});
