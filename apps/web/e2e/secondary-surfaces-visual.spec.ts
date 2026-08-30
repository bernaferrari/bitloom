import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { dismissWelcome } from "./helpers";

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "chromium-1280x800", "Three product target viewports only");
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
});

async function expectAccessible(page: Page, root: string) {
  const result = await new AxeBuilder({ page }).include(root).analyze();
  expect(
    result.violations
      .filter(({ impact }) => impact === "critical" || impact === "serious")
      .map(({ id, impact }) => `${id} (${impact})`),
  ).toEqual([]);
}

async function expectTouchFloors(locator: Locator) {
  const misses = await locator.evaluate((root) => {
    if (!matchMedia("(pointer: coarse)").matches) return [];
    return [...root.querySelectorAll<HTMLElement>("button,a[href],input,summary")]
      .filter((element) => {
        if (element.tabIndex < 0) return false;
        const hitTarget =
          element.matches("input") && element.closest("label")
            ? element.closest<HTMLElement>("label")!
            : element;
        const style = getComputedStyle(element);
        const rect = hitTarget.getBoundingClientRect();
        return (
          style.display !== "none" &&
          style.visibility !== "hidden" &&
          rect.width > 0 &&
          (rect.width < 44 || rect.height < 44)
        );
      })
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return `${element.textContent?.trim() || element.getAttribute("aria-label") || element.tagName} (${Math.round(rect.width)}×${Math.round(rect.height)})`;
      });
  });
  expect(misses).toEqual([]);
}

async function openHomeDestination(page: Page, destination: string) {
  await page.reload();
  await page.locator("[data-welcome-browse]").click();
  await page.locator(`[data-home-destination='${destination}']`).click();
  await expect(page.locator(`[data-home-destination-panel='${destination}']`)).toBeVisible();
}

test("support is grouped, searchable, concise, and pointer-focus clean", async ({ page }) => {
  await openHomeDestination(page, "support");
  const support = page.locator("[data-home-support]");
  await expect(support.locator(".cs-support-groups > section")).toHaveCount(4);
  await expect(support.locator(".cs-support-technical[open]")).toHaveCount(0);

  const visibleQuestions = await support.locator("[data-home-support-q]").allTextContents();
  expect(visibleQuestions.join(" ")).not.toMatch(/Living Device|\bLaw:/i);
  const headingOutline = await page
    .locator("[data-home-destination-heading='support']")
    .evaluate((heading) => getComputedStyle(heading).outlineStyle);
  expect(headingOutline).toBe("none");

  await support.locator("input[type='search']").fill("crash");
  await expect(support.locator("[data-home-support-faq]")).toHaveCount(1);
  await expect(support.locator("[data-home-support-faq='crash']")).toContainText(
    /Studio crashed|estúdio travou/i,
  );
  await support.locator("input[type='search']").fill("");

  await expectAccessible(page, ".cs-home");
  await expectTouchFloors(support);
  await expect(page).toHaveScreenshot("secondary-support.png", { animations: "disabled" });
});

test("recovery protects safe actions and status reports only actionable truth", async ({
  page,
}) => {
  await openHomeDestination(page, "recovery");
  const recovery = page.locator("[data-home-destination-panel='recovery']");
  await expect(recovery.locator("[data-home-backup-export]")).toBeVisible();
  await expect(recovery.locator("[data-home-backup-import]")).toBeVisible();
  await expect(recovery).toContainText(/bring your saved work back|recuperar seu trabalho/i);
  await expect(recovery).not.toContainText(
    /JSON file|arquivo JSON|validates projects|valida os projetos/i,
  );
  await expect(recovery.locator(".cs-recovery-danger")).not.toHaveAttribute("open", "");
  await expectTouchFloors(recovery);
  await expect(page).toHaveScreenshot("secondary-recovery.png", { animations: "disabled" });

  await page.locator("[data-home-destination='store']").click();
  const status = page.locator("[data-store-features]");
  await expect(status.locator(".cs-status-grid > article")).toHaveCount(3);
  await expect(status).not.toContainText(/THE BOARD PLAYABLE NOW|Living Device|Dispositivo Vivo/i);
  await expect(status.locator("button:disabled")).toHaveCount(0);
  await expect(status.locator("[data-steam-cta='pending']")).toContainText(
    /Steam page not published|Página da Steam não publicada/i,
  );
  await expectTouchFloors(status);
  await expect(page).toHaveScreenshot("secondary-status.png", { animations: "disabled" });
});

test("analytics presents progress before local diagnostics", async ({ page }) => {
  const fixedTime = new Date("2026-08-30T12:00:00-03:00");
  await page.clock.setFixedTime(fixedTime);
  await page.evaluate(() => {
    const now = Date.now();
    localStorage.setItem(
      "circuit-studio.analytics.v1",
      JSON.stringify([
        { id: "a", t: now - 4_000, type: "component_place", typeId: "C-AND" },
        { id: "b", t: now - 3_000, type: "wire_add" },
        { id: "c", t: now - 2_000, type: "sim_run", deltas: 4, nodes: 3, oscillation: false },
        { id: "d", t: now - 1_000, type: "mission_complete", missionId: "sf.and" },
      ]),
    );
  });
  await page.goto("/analytics");
  const dashboard = page.locator("[data-analytics-page]");
  await expect(dashboard.locator("[data-analytics-kpis] article")).toHaveCount(4);
  await expect(dashboard).toContainText(/Circuit practice|Prática de circuitos/i);
  await expect(dashboard.locator("[data-crash-log]")).not.toHaveAttribute("open", "");
  await expect(dashboard.locator("[data-analytics-recent]")).toContainText(
    /Ran a simulation|Simulação executada/i,
  );
  await expectAccessible(page, "[data-analytics-page]");
  await expectTouchFloors(dashboard);
  await expect(page).toHaveScreenshot("secondary-analytics.png", { animations: "disabled" });
});

test("quiz is a focused assessment workspace with honest mode state", async ({ page }) => {
  const fixedTime = new Date("2026-08-30T12:00:00-03:00");
  await page.clock.setFixedTime(fixedTime);
  await page.goto("/quiz");
  const quiz = page.locator("[data-quiz-page]");
  await expect(quiz).toBeVisible({ timeout: 10_000 });
  await expect(page.locator("[data-route-context-link]")).toHaveText(/Learning|Aprendizado/i, {
    timeout: 10_000,
  });
  await expect(page.locator("[data-route-context-link]")).toHaveAttribute("href", "/#learn");
  await expect(quiz).toContainText(/15-minute practice|Prática de 15 minutos/i);
  await expect(quiz.locator("[data-quiz-support-tip]")).not.toHaveAttribute("open", "");
  await expect(quiz.locator("[data-assessment-prompt]")).toBeVisible();
  await expect(quiz.locator("[data-assessment-submit]")).toBeDisabled();
  await expect(quiz.locator("[data-exam-timer]")).toHaveText(/^(15:00|14:5[89])$/);
  await expect(quiz).toContainText(
    /Write an answer to continue|Escreva uma resposta para continuar/i,
  );
  await expectAccessible(page, "[data-quiz-page]");
  await expectTouchFloors(quiz);
  await page.addStyleTag({
    content:
      '[data-exam-timer]{font-size:0!important}[data-exam-timer]::after{content:"15:00";font-size:12px}',
  });
  await expect(page).toHaveScreenshot("secondary-quiz.png", { animations: "disabled" });
});

test("build assessment guidance stays task-first in both languages", async ({ page }) => {
  for (const locale of ["en", "pt-BR"] as const) {
    await page.evaluate((nextLocale) => {
      localStorage.setItem("circuit-studio.locale", nextLocale);
    }, locale);
    await page.goto("/quiz?mode=circuit");

    const launcher = page.locator("[data-circuit-assessment-launcher]");
    await expect(launcher).toBeVisible({ timeout: 10_000 });
    await expect(launcher).toContainText(
      locale === "pt-BR"
        ? "Escolha um objetivo, monte o circuito e envie quando estiver pronto."
        : "Choose a goal, build the circuit, and submit when you are ready.",
    );
    await expect(launcher).not.toContainText(
      /reserved|grading rows|linhas reservadas|linhas de correção|logic-and-v1|· v\d/i,
    );

    await page.goto("/quiz?mode=heldout");
    await expect(page.locator("[data-quiz-title]")).toHaveText(
      locale === "pt-BR" ? "Revisão independente" : "Independent review",
    );
  }
});

test("missing project explains local scope and offers recovery", async ({ page }) => {
  await page.goto("/project/not-on-this-device");
  const state = page.locator("[data-project-route-state='missing']");
  await expect(state).toBeVisible({ timeout: 10_000 });
  await expect(state).toContainText(/not on this device|não está neste dispositivo/i);
  await expect(state.locator("a[href='/#recovery']")).toBeVisible();
  await expectAccessible(page, "[data-project-route-state]");
  await expectTouchFloors(state);
  await expect(page).toHaveScreenshot("secondary-project-missing.png", { animations: "disabled" });
});

test("project loading stays concise while the editor chunk resolves", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  let releaseEditorChunk: (() => void) | undefined;
  const editorChunkGate = new Promise<void>((resolve) => {
    releaseEditorChunk = resolve;
  });
  await page.route(/\/assets\/CircuitStudioApp-[^/]+\.js(?:\?.*)?$/, async (route) => {
    await editorChunkGate;
    await route.continue();
  });

  await dismissWelcome(page);
  await page.locator("[data-home-blank], [data-home-new-project]").first().click();
  const state = page.locator("[data-project-route-state='loading']");
  await expect(state).toBeVisible({ timeout: 10_000 });
  await expect(state).toContainText(/Preparing your studio|Preparando seu estúdio/i);
  await expect(state).toContainText(
    /Your circuit will open in a moment|Seu circuito vai abrir em instantes/i,
  );
  await expect(state).not.toContainText(/layout shift|reserved|saltos na tela|espaço da placa/i);
  await expectAccessible(page, "[data-project-route-state]");
  await expect(page).toHaveScreenshot("secondary-project-loading.png", {
    animations: "disabled",
  });

  releaseEditorChunk?.();
  await expect(page.locator("canvas.circuit-canvas")).toBeVisible({ timeout: 20_000 });
});

test("project chunk failure becomes a calm recoverable crash state", async ({ page }) => {
  await page.route(/\/assets\/CircuitStudioApp-[^/]+\.js(?:\?.*)?$/, (route) =>
    route.abort("failed"),
  );
  await dismissWelcome(page);
  await page.locator("[data-home-blank], [data-home-new-project]").first().click();

  const state = page.locator("[data-project-route-state='crash']");
  await expect(state).toBeVisible({ timeout: 10_000 });
  await expect(state).toContainText(/studio could not open|Não foi possível abrir o estúdio/i);
  await expect(state).toContainText(/download or restore a backup|baixar ou restaurar um backup/i);
  await expect(state).not.toContainText(/stored locally|reset action|salvo localmente|reinício/i);
  await expect(state.locator("[data-project-crash-retry]")).toBeVisible();
  await expect(state.locator(".cs-project-state-details")).not.toHaveAttribute("open", "");
  await expectAccessible(page, "[data-project-route-state]");
  await expectTouchFloors(state);
  await expect(page).toHaveScreenshot("secondary-project-crash.png", { animations: "disabled" });
});
