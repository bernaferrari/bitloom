import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { HomeProjectLauncher } from "./HomeProjectLauncher";
import { HomeRecentProjects } from "./HomeRecentProjects";
import { HomeProjectStage } from "./HomeProjectStage";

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
        recentProject={{ id: "cpu", name: "My CPU", metadata: { experience: "studio" } }}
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
    expect(rendered.container.querySelector("[data-home-resume]")?.textContent).toContain("My CPU");
    expect(
      rendered.container.querySelector("[data-home-continue-project]")?.getAttribute("aria-label"),
    ).toBe("Continue project: My CPU");
    expect(rendered.container.querySelectorAll(".cs-btn--primary")).toHaveLength(1);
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
          name: "Inverter assignment",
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

  it("keeps older and same-name projects reachable, searchable, and individually openable", async () => {
    const onOpen = vi.fn();
    const projects = Array.from({ length: 6 }, (_, index) => ({
      id: `cpu-${index}`,
      name: index === 5 ? "Older processor" : "Untitled circuit",
      updatedAt: "2026-08-30T12:00:00.000Z",
    }));
    rendered = renderSolid(() => (
      <HomeRecentProjects
        locale="en"
        projects={projects}
        hidden={false}
        onRefresh={vi.fn()}
        onOpen={onOpen}
      />
    ));

    expect(rendered.container.querySelectorAll(".cs-home-recent-item")).toHaveLength(4);
    const showAll = rendered.container.querySelector<HTMLButtonElement>("[data-home-all-projects]");
    expect(showAll?.textContent).toContain("6 projects");
    showAll?.click();
    expect(rendered.container.querySelectorAll(".cs-home-recent-item")).toHaveLength(6);
    expect(showAll?.getAttribute("aria-expanded")).toBe("true");

    const search = rendered.container.querySelector<HTMLInputElement>("input[type='search']");
    if (!search) throw new Error("Project search did not render");
    await Promise.resolve();
    expect(document.activeElement).toBe(search);
    search.value = "OLDER";
    search.dispatchEvent(new InputEvent("input", { bubbles: true }));
    expect(rendered.container.querySelectorAll(".cs-home-recent-item")).toHaveLength(1);
    rendered.container.querySelector<HTMLButtonElement>(".cs-home-recent-item")?.click();
    expect(onOpen).toHaveBeenCalledWith("cpu-5");

    search.value = "missing";
    search.dispatchEvent(new InputEvent("input", { bubbles: true }));
    expect(rendered.container.querySelector("[role='status']")?.textContent).toContain("missing");
    rendered.container.querySelector<HTMLButtonElement>("[data-home-project-clear]")?.click();
    expect(search.value).toBe("");
    expect(document.activeElement).toBe(search);
    expect(rendered.container.querySelectorAll(".cs-home-recent-item")).toHaveLength(6);
    search.value = "Older";
    search.dispatchEvent(new InputEvent("input", { bubbles: true }));
    search.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(search.value).toBe("");
    expect(rendered.container.querySelectorAll(".cs-home-recent-item")).toHaveLength(6);
    showAll?.click();
    expect(rendered.container.querySelectorAll(".cs-home-recent-item")).toHaveLength(4);
  });

  it("keeps a project openable when imported date metadata is invalid", () => {
    const onOpen = vi.fn();
    rendered = renderSolid(() => (
      <HomeRecentProjects
        locale="en"
        projects={[{ id: "old", name: "Imported work", updatedAt: "invalid" }]}
        hidden={false}
        onRefresh={vi.fn()}
        onOpen={onOpen}
      />
    ));
    expect(rendered.container.querySelector("time")).toBeNull();
    rendered.container.querySelector<HTMLButtonElement>(".cs-home-recent-item")?.click();
    expect(onOpen).toHaveBeenCalledWith("old");
  });

  it("disables every project launch while creation is pending and announces progress", () => {
    const onEnterExperience = vi.fn();
    const onStartScoreMachine = vi.fn();
    rendered = renderSolid(() => (
      <HomeProjectLauncher
        locale="en"
        hidden={false}
        loading
        recentProject={undefined}
        onContinueProject={vi.fn()}
        onOpenProjectAs={vi.fn()}
        onOpenSupport={vi.fn()}
        onEnterExperience={onEnterExperience}
        onStartScoreMachine={onStartScoreMachine}
      />
    ));
    const launches = [
      ...rendered.container.querySelectorAll<HTMLButtonElement>("[data-experience] button"),
    ];
    expect(launches).toHaveLength(4);
    expect(launches.every((button) => button.disabled)).toBe(true);
    launches[0]?.click();
    expect(onEnterExperience).not.toHaveBeenCalled();
    rendered.container.querySelector<HTMLButtonElement>("[data-home-score-machine]")?.click();
    expect(onStartScoreMachine).not.toHaveBeenCalled();
    expect(rendered.container.querySelector("[role='status']")?.textContent).toBe(
      "Creating project…",
    );
  });

  it("lets users try an inverter and announces the real output in both states", () => {
    rendered = renderSolid(() => <HomeProjectStage locale="en" />);
    const toggle = rendered.container.querySelector<HTMLButtonElement>(
      "[data-home-preview-toggle]",
    );
    const output = rendered.container.querySelector("[data-home-preview-output]");
    const status = rendered.container.querySelector("[role='status']");
    expect(toggle?.getAttribute("aria-pressed")).toBe("false");
    expect(output?.textContent).toBe("Y = 1");
    expect(status?.textContent).toContain("The light is on");
    toggle?.click();
    expect(toggle?.getAttribute("aria-pressed")).toBe("true");
    expect(output?.textContent).toBe("Y = 0");
    expect(status?.textContent).toContain("The light is off");
    toggle?.click();
    expect(output?.textContent).toBe("Y = 1");
  });
  it.each(["en" as const, "pt-BR" as const])(
    "lets the %s counter teach every bit and wrap at 16",
    (locale) => {
      rendered = renderSolid(() => <HomeProjectStage locale={locale} />);
      rendered.container.querySelector<HTMLButtonElement>("[data-home-counter-select]")?.click();
      const pulse = rendered.container.querySelector<HTMLButtonElement>(
        "[data-home-counter-pulse]",
      );
      const reset = rendered.container.querySelector<HTMLButtonElement>(
        "[data-home-counter-reset]",
      );
      const value = rendered.container.querySelector("[data-home-counter-value]");
      expect(reset?.disabled).toBe(true);
      for (let count = 1; count <= 15; count += 1) pulse?.click();
      expect(value?.textContent).toBe("15");
      expect(rendered.container.querySelectorAll('.cs-home-bit[data-on="1"]')).toHaveLength(4);
      expect(rendered.container.querySelector('[role="status"]')?.textContent).toContain("1111");
      pulse?.click();
      expect(value?.textContent).toBe("0");
      expect(rendered.container.querySelectorAll('.cs-home-bit[data-on="1"]')).toHaveLength(0);
      pulse?.click();
      reset?.click();
      expect(value?.textContent).toBe("0");
    },
  );
});
