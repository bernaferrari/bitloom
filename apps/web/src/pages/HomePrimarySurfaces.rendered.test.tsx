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
    ["en" as const, "Creating project…"],
    ["pt-BR" as const, "Criando projeto…"],
  ])("names the %s project-loading action", (locale, loadingLabel) => {
    rendered = renderSolid(() => (
      <HomeProjectLauncher
        locale={locale}
        hidden={false}
        loading
        recentProject={undefined}
        onNewProject={vi.fn()}
        onContinueProject={vi.fn()}
        onStartLearning={vi.fn()}
        onOpenSupport={vi.fn()}
      />
    ));

    const loadingAction = rendered.container.querySelector<HTMLButtonElement>(
      "[data-home-project-loading='true']",
    );
    expect(loadingAction?.disabled).toBe(true);
    expect(loadingAction?.getAttribute("aria-busy")).toBe("true");
    expect(loadingAction?.getAttribute("aria-label")).toBe(loadingLabel);
    expect(loadingAction?.textContent?.trim()).toBe(loadingLabel);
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
