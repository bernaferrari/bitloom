import { Route, Router, useNavigate, type RouteSectionProps } from "@solidjs/router";
import { Suspense } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setLocale } from "../lib/i18n";
import { createAndSaveProject, listProjects } from "../lib/projectStore";
import { markWelcomeSeen } from "../lib/telemetry";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { HomePage } from "./HomePage";

let rendered: RenderedSolid | undefined;

function NewProjectNavigation(props: RouteSectionProps) {
  const navigate = useNavigate();
  return (
    <>
      <button type="button" data-test-new-command onClick={() => navigate("/?new=studio")}>
        New project command
      </button>
      <Suspense>{props.children}</Suspense>
    </>
  );
}

function renderHome(withNewCommand = false) {
  rendered = renderSolid(() => (
    <Router root={withNewCommand ? NewProjectNavigation : undefined}>
      <Route path="/" component={HomePage} />
      <Route path="/project/:id" component={() => <p data-test-opened-project>Project opened</p>} />
    </Router>
  ));
  return rendered.container;
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  history.replaceState(null, "", "/");
  setLocale("en");
  vi.restoreAllMocks();
  markWelcomeSeen();
  HTMLElement.prototype.scrollIntoView = () => undefined;
  vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
});

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  vi.restoreAllMocks();
  setLocale("en");
});

describe("HomePage destinations", () => {
  it("creates exactly one new Studio project through SPA navigation from an existing project", async () => {
    const container = renderHome(true);
    container.querySelector<HTMLButtonElement>("[data-home-new-project]")?.click();
    await vi.waitFor(() => {
      expect(container.querySelector("[data-test-opened-project]")).not.toBeNull();
      expect(listProjects()).toHaveLength(1);
    });
    const existing = listProjects()[0]!;
    container.querySelector<HTMLButtonElement>("[data-test-new-command]")?.click();
    await vi.waitFor(() => {
      const projects = listProjects();
      expect(projects).toHaveLength(2);
      const created = projects.find((project) => project.id !== existing.id);
      expect(created?.metadata.experience).toBe("studio");
      expect(sessionStorage.getItem(`cs:seed:${created?.id}`)).toBe("blank");
      expect(location.pathname).toBe(`/project/${created?.id}`);
      expect(location.search).toBe("");
      expect(container.querySelector("[data-test-opened-project]")).not.toBeNull();
    });
  });

  it("consumes a Studio request when only the Home query changes", async () => {
    const container = renderHome(true);
    container.querySelector<HTMLButtonElement>("[data-test-new-command]")?.click();
    await vi.waitFor(() => {
      const projects = listProjects();
      expect(projects).toHaveLength(1);
      expect(projects[0]?.metadata.experience).toBe("studio");
      expect(location.pathname).toBe(`/project/${projects[0]?.id}`);
    });
  });

  it("does not hide saved projects that happen to share a name", () => {
    for (let index = 0; index < 6; index += 1) createAndSaveProject("Untitled circuit");
    const container = renderHome();
    expect(container.querySelectorAll(".cs-home-recent-item")).toHaveLength(4);
    container.querySelector<HTMLButtonElement>("[data-home-all-projects]")?.click();
    expect(container.querySelectorAll(".cs-home-recent-item")).toHaveLength(6);
  });

  it("honors a new Studio request on arrival and removes the one-time query", async () => {
    localStorage.clear();
    history.replaceState(null, "", "/?new=studio");
    renderHome();
    await vi.waitFor(() => expect(listProjects()).toHaveLength(1));
    const project = listProjects()[0];
    expect(project?.metadata.experience).toBe("studio");
    expect(sessionStorage.getItem(`cs:seed:${project?.id}`)).toBe("blank");
    expect(location.search).toBe("");
    await vi.waitFor(() => expect(location.pathname).toBe(`/project/${project?.id}`));
    expect(document.querySelector("[data-accessible-modal]")).toBeNull();
  });

  it("retries the requested Studio project after storage becomes available", () => {
    const container = renderHome();
    const write = vi.spyOn(localStorage, "setItem").mockImplementationOnce(() => {
      throw new Error("Storage temporarily unavailable");
    });
    container.querySelector<HTMLButtonElement>("[data-home-new-project]")?.click();
    expect(container.textContent).toContain("Storage temporarily unavailable");
    expect(listProjects()).toHaveLength(0);
    write.mockRestore();
    container.querySelector<HTMLButtonElement>("[data-start-play]")?.click();
    const project = listProjects()[0];
    expect(project?.metadata.experience).toBe("studio");
    expect(sessionStorage.getItem(`cs:seed:${project?.id}`)).toBe("blank");
  });

  it("lets a first-time visitor open Recovery without an unrelated welcome modal", () => {
    localStorage.clear();
    history.replaceState(null, "", "/#recovery");
    const container = renderHome();
    expect(document.querySelector("[data-accessible-modal]")).toBeNull();
    expect(
      container.querySelector<HTMLElement>("[data-home-destination-panel='recovery']")?.hidden,
    ).toBe(false);
  });

  it("contains first-run focus, closes on Escape, inerts the app, and restores a useful focus target", async () => {
    localStorage.clear();
    const container = renderHome();
    await Promise.resolve();

    const dialog = document.querySelector<HTMLElement>("[data-accessible-modal]");
    const home = container.querySelector<HTMLElement>(".cs-home");
    expect(dialog?.getAttribute("role")).toBe("dialog");
    expect(dialog?.getAttribute("aria-modal")).toBe("true");
    expect(dialog?.querySelector("[data-first-run]")).not.toBeNull();
    expect(home?.inert).toBe(true);
    expect(document.activeElement).toBe(dialog?.querySelector("button"));
    expect(dialog?.textContent).toContain("Make the light turn on");
    expect(dialog?.querySelector("[data-welcome-start-play]")?.textContent).toMatch(
      /Play first light/,
    );

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await Promise.resolve();
    await Promise.resolve();

    expect(document.querySelector("[data-accessible-modal]")).toBeNull();
    expect(home?.inert).toBe(false);
    expect(document.activeElement).toBe(
      container.querySelector<HTMLElement>("[data-home-new-project]"),
    );
  });

  it("gives a new user three explicit experience entries without duplicate launch actions", () => {
    const container = renderHome();

    expect(container.querySelector("[data-home-new-project]")?.textContent?.trim()).toBe(
      "Open the studio",
    );
    expect(container.textContent).not.toContain("Start learning");
    expect(container.querySelector("[data-home-hero]")?.textContent?.trim()).toBe(
      "Your circuit projects",
    );
    expect(container.querySelector("[data-home-about]")?.hasAttribute("open")).toBe(false);
  });

  it("opens as a calm project launcher with Continue and the three experience entries", () => {
    createAndSaveProject("Recent CPU");
    const container = renderHome();
    const nav = container.querySelector("[data-home-destination-nav]");
    const destinations = [...(nav?.querySelectorAll("button") ?? [])];

    expect(destinations.map((button) => button.textContent?.trim())).toEqual([
      "Projects",
      "Learn",
      "Support",
      "Recovery",
      "Store & status",
    ]);
    expect(destinations[0]?.getAttribute("aria-current")).toBe("page");
    expect(
      destinations.every((button) => button.tagName === "BUTTON" && button.tabIndex === 0),
    ).toBe(true);
    expect(container.querySelector("[data-home-destination-panel='projects']")?.hidden).toBe(false);
    expect(
      [...container.querySelectorAll<HTMLElement>("[data-home-destination-panel='learn']")].every(
        (panel) => panel.hidden,
      ),
    ).toBe(true);
    expect(
      [...container.querySelectorAll<HTMLElement>("[data-home-destination-panel='store']")].every(
        (panel) => panel.hidden,
      ),
    ).toBe(true);
    expect(container.querySelector("[data-home-operations]")?.hidden).toBe(true);
    expect(container.textContent).toContain("Continue project");
    expect(container.textContent).toContain("Start a machine");
    expect(container.textContent).toContain("Open the studio");
    expect(container.querySelector("[data-home-about]")?.hasAttribute("open")).toBe(false);
  });

  it("switches named destinations without leaving inactive controls in the tab order", async () => {
    const container = renderHome();
    const projectsPanel = container.querySelector<HTMLElement>(
      "[data-home-destination-panel='projects']",
    );
    const learnButton = container.querySelector<HTMLButtonElement>(
      "[data-home-destination='learn']",
    );
    learnButton?.click();
    await vi.waitFor(() => expect(location.hash).toBe("#learn"));

    expect(location.hash).toBe("#learn");
    expect(learnButton?.getAttribute("aria-current")).toBe("page");
    expect(projectsPanel?.hidden).toBe(true);
    expect(
      [...container.querySelectorAll<HTMLElement>("[data-home-destination-panel='learn']")].every(
        (panel) => !panel.hidden,
      ),
    ).toBe(true);

    const supportButton = container.querySelector<HTMLButtonElement>(
      "[data-home-destination='support']",
    );
    supportButton?.click();
    await vi.waitFor(() => expect(location.hash).toBe("#support"));

    const support = container.querySelector<HTMLElement>("[data-home-support]");
    expect(location.hash).toBe("#support");
    expect(support?.hidden).toBe(false);
    expect(container.querySelector<HTMLElement>("[data-home-operations]")?.hidden).toBe(false);
    expect(
      [
        ...container.querySelectorAll<HTMLElement>("[data-home-destination-panel='recovery']"),
      ].every((panel) => panel.hidden),
    ).toBe(true);
    const faqItems = [...container.querySelectorAll<HTMLDetailsElement>(".cs-home-faq-item")];
    expect(faqItems.length).toBeGreaterThan(5);
    expect(faqItems.every((item) => !item.open)).toBe(true);
    faqItems[0]?.querySelector("summary")?.click();
    expect(faqItems[0]?.open).toBe(true);
  });

  it.each([
    ["en" as const, "Start intro assignment", "Open Play practice", "Open Studio"],
    ["pt-BR" as const, "Começar tarefa introdutória", "Abrir prática no Play", "Abrir o Studio"],
  ])("makes Learn an optional Classroom surface in %s", async (locale, classroom, play, studio) => {
    setLocale(locale);
    const container = renderHome();
    container.querySelector<HTMLButtonElement>("[data-home-destination='learn']")?.click();
    await Promise.resolve();

    const learn = container.querySelector<HTMLElement>("[data-learn-overview]");
    const copy = learn?.textContent ?? "";
    expect(learn?.hidden).toBe(false);
    expect(copy).toContain(classroom);
    expect(copy).toContain(play);
    expect(copy).toContain(studio);
    expect(learn?.querySelector("[data-learn-classroom-action]")).not.toBeNull();
    expect(learn?.querySelector("[data-learn-play-action]")).not.toBeNull();
    expect(learn?.querySelector("[data-learn-studio-action]")).not.toBeNull();
    expect(learn?.querySelector(".cs-learn-depth")).toBeNull();
    expect(copy).not.toMatch(
      /certification|certificação|Gate[- ]?[12]|four-week|quatro semanas|course catalog|catálogo|locked|bloquead|badge|selo/i,
    );
    learn?.querySelector<HTMLAnchorElement>("a[href='/']")?.click();
    await vi.waitFor(() => {
      expect(
        container.querySelector<HTMLElement>("[data-home-destination-panel='projects']")?.hidden,
      ).toBe(false);
      expect(location.hash).toBe("");
    });
  });

  it("groups support by task and filters concise answers without expanding technical detail", async () => {
    const container = renderHome();
    container.querySelector<HTMLButtonElement>("[data-home-destination='support']")?.click();
    await Promise.resolve();

    const support = container.querySelector<HTMLElement>("[data-home-support]");
    expect(support?.hidden).toBe(false);
    expect(support?.querySelectorAll(":scope > .cs-support-groups > section")).toHaveLength(4);
    expect(
      [...(support?.querySelectorAll(".cs-support-answer-summary") ?? [])].every(
        (answer) =>
          !/\bLaw:|Gate[- ]?[12]|certification|course catalog/i.test(answer.textContent ?? ""),
      ),
    ).toBe(true);
    expect(
      [...(support?.querySelectorAll<HTMLDetailsElement>(".cs-support-technical") ?? [])].every(
        (detail) => !detail.open,
      ),
    ).toBe(true);

    const search = support?.querySelector<HTMLInputElement>("input[type='search']");
    if (!search) throw new Error("Support search did not render");
    search.value = "Logisim";
    search.dispatchEvent(new InputEvent("input", { bubbles: true }));
    await Promise.resolve();

    expect(support?.querySelectorAll("[data-home-support-faq]")).toHaveLength(1);
    expect(support?.querySelector("[data-home-support-faq='logisim']")).not.toBeNull();
  });

  it("follows recovery links from support through SPA hash navigation", async () => {
    const container = renderHome();
    container.querySelector<HTMLButtonElement>("[data-home-destination='support']")?.click();
    await Promise.resolve();
    const help = container.querySelector<HTMLElement>("[data-support-faq='crash']");
    const details = help?.querySelector<HTMLDetailsElement>("details");
    if (details) details.open = true;
    const recoveryLink = help?.querySelector<HTMLAnchorElement>("a[href='/#recovery']");
    recoveryLink?.focus();
    recoveryLink?.click();
    await vi.waitFor(() => {
      expect(location.hash).toBe("#recovery");
      expect(
        container.querySelector<HTMLElement>("[data-home-destination-panel='recovery']")?.hidden,
      ).toBe(false);
      expect(container.querySelector<HTMLElement>("[data-home-support]")?.hidden).toBe(true);
      expect(document.activeElement).toBe(
        container.querySelector("[data-home-destination-heading='recovery']"),
      );
    });
  });

  it("keeps recovery safe actions prominent and destructive resets collapsed", async () => {
    const container = renderHome();
    container.querySelector<HTMLButtonElement>("[data-home-destination='recovery']")?.click();
    await Promise.resolve();

    const recovery = container.querySelector<HTMLElement>(
      "[data-home-destination-panel='recovery']",
    );
    expect(recovery?.hidden).toBe(false);
    expect(recovery?.querySelector("[data-home-backup-export]")).not.toBeNull();
    expect(recovery?.querySelector("[data-home-backup-import]")).not.toBeNull();
    expect(recovery?.querySelector<HTMLDetailsElement>(".cs-recovery-danger")?.open).toBe(false);
    expect(recovery?.textContent).toContain(
      "Choose a Signal Foundry backup to bring your saved work back.",
    );
    expect(recovery?.textContent).not.toMatch(/JSON file|validates projects|destructive/i);
  });

  it("reports actionable local, release, and analytics status", async () => {
    const container = renderHome();
    container.querySelector<HTMLButtonElement>("[data-home-destination='store']")?.click();
    await Promise.resolve();

    const status = container.querySelector<HTMLElement>("[data-store-features]");
    expect(status?.hidden).toBe(false);
    expect(status?.querySelectorAll(".cs-status-grid > article")).toHaveLength(3);
    expect(status?.querySelector("a[href='/#recovery']")).not.toBeNull();
    expect(status?.querySelector("a[href='/analytics']")).not.toBeNull();
    expect(status?.querySelector("[data-steam-cta='pending']")).not.toBeNull();
  });

  it("keeps destination labels and project actions localized in pt-BR", () => {
    setLocale("pt-BR");
    createAndSaveProject("CPU recente");
    const container = renderHome();

    expect(
      [...container.querySelectorAll("[data-home-destination-nav] button")].map((button) =>
        button.textContent?.trim(),
      ),
    ).toEqual(["Projetos", "Aprender", "Suporte", "Recuperação", "Loja e status"]);
    expect(container.textContent).toContain("Continuar projeto");
    expect(container.textContent).toContain("Iniciar uma máquina");
    expect(container.textContent).toContain("Abrir o estúdio");
  });
});
