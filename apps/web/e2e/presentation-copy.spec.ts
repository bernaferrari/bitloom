import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const INTERNAL_COPY =
  /(?:\b(?:Law|Lei):|\b(?:Living Device|Dispositivo Vivo|Support FAQ|FAQ de Suporte)\b)/i;

async function openFirstLight(page: Page, locale: "en" | "pt-BR") {
  await page.goto("/");
  await page.evaluate((nextLocale) => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("circuit-studio.locale", nextLocale);
    localStorage.setItem("circuit-foundry.focusMode.v1", "off");
  }, locale);
  await page.goto("/?rebuildMission=sf.blink");

  const studio = page.locator("[data-component-count]");
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  const mission = page.locator("[data-mission-panel]");
  if (!(await mission.isVisible())) {
    const questTab = page.getByRole("tab", {
      name: locale === "pt-BR" ? "Missão" : "Quest",
      exact: true,
    });
    if (await questTab.isVisible()) {
      await questTab.click();
    } else {
      const inspector = page.locator("[data-dock-open-inspector]");
      if (await inspector.isVisible()) {
        await inspector.click();
      } else {
        await page.locator("[data-dock-more]").click();
        await page
          .getByRole("menuitem", { name: locale === "pt-BR" ? "Inspetor" : "Inspector" })
          .click();
      }
      await page
        .getByRole("tab", {
          name: locale === "pt-BR" ? "Missão" : "Quest",
          exact: true,
        })
        .click();
    }
  }
  await expect(mission).toBeVisible();
  return { studio, mission };
}

for (const locale of ["en", "pt-BR"] as const) {
  test(`${locale} editor chrome uses task copy and keeps teaching detail on demand`, async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "chromium-1280x800", "Three product target viewports");
    const { studio, mission } = await openFirstLight(page, locale);

    const visibleMissionCopy = await mission.innerText();
    expect(visibleMissionCopy).not.toMatch(INTERNAL_COPY);
    expect(visibleMissionCopy).toMatch(
      locale === "pt-BR" ? /Y|preveja|missão/i : /Y|predict|mission/i,
    );

    const visibleAria = await page
      .locator("[aria-label]:visible")
      .evaluateAll((elements) =>
        elements.map((element) => element.getAttribute("aria-label") ?? ""),
      );
    expect(visibleAria.filter((label) => INTERNAL_COPY.test(label))).toEqual([]);

  const actionLabels =
    locale === "pt-BR"
        ? ["Início", "Controles da placa"]
        : ["Home", "Board controls"];
    for (const label of actionLabels) {
      await expect(page.locator(`[aria-label="${label}"]`).first()).toBeAttached();
    }
    await expect(page.locator("[data-open-share]")).toHaveCount(0);

    const rightRail = page.locator("[data-studio-right-panel]");
    if (await rightRail.isVisible()) {
      await rightRail
        .getByRole("button", {
          name: locale === "pt-BR" ? /^Recolher inspetor/ : /^Collapse inspector/,
        })
        .click();
      await expect(rightRail).toBeHidden();
    }

    await page.locator("[data-dock-more]").click();
    await expect(
      page.getByRole("menuitem", { name: locale === "pt-BR" ? "Inspetor" : "Inspector" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");

    const statusRegion = page.locator('.cs-studio-top [role="status"]');
    await expect(statusRegion).toHaveClass(/sr-only/);
    const compactStatus = (await statusRegion.innerText()).trim();
    expect(compactStatus).toBe(locale === "pt-BR" ? "Pronto" : "Ready");
    expect(compactStatus.length).toBeLessThanOrEqual(30);
    expect(compactStatus).not.toMatch(INTERNAL_COPY);

    await page.locator("[data-more-menu]").click();
    await expect(page.locator('[data-topbar-utility="sound"]')).toHaveAccessibleName(
      locale === "pt-BR" ? "Silenciar sons" : "Mute sounds",
    );
    await expect(page.locator('[data-topbar-utility="pause"]')).toHaveAccessibleName(
      locale === "pt-BR" ? "Pausar simulação" : "Pause simulation",
    );
    await page.locator("[data-menu-settings]").click();
    const settings = page.locator("[data-settings-panel]");
    await expect(settings).toBeVisible();
    await expect(
      settings.getByRole("heading", { name: locale === "pt-BR" ? "Ajustes" : "Settings" }),
    ).toBeVisible();
    await expect(
      settings.getByLabel(locale === "pt-BR" ? "Fechar ajustes" : "Close settings"),
    ).toBeVisible();
    expect(await settings.innerText()).not.toMatch(INTERNAL_COPY);

    const support = page.locator("[data-settings-support]");
    await support.locator(":scope > summary").click();
    await expect(support).toHaveJSProperty("open", true);
    const helpDetail = await support.locator("[data-settings-support-list]").innerText();
    expect(helpDetail.length).toBeGreaterThan(120);
    expect(helpDetail).not.toMatch(INTERNAL_COPY);

    const canvasStatus = page.locator("[data-canvas-status]");
    if (await canvasStatus.isVisible()) {
      const status = (await canvasStatus.innerText()).trim();
      expect(status.length).toBeLessThanOrEqual(100);
      expect(status.split(/[.!?]+/).filter(Boolean)).toHaveLength(1);
    }

    const accessibility = await new AxeBuilder({ page }).include("[data-settings-panel]").analyze();
    expect(
      accessibility.violations
        .filter(({ impact }) => impact === "critical" || impact === "serious")
        .map(({ id }) => id),
    ).toEqual([]);

    const screenshotPath = testInfo.outputPath(
      `presentation-${locale}-${testInfo.project.name}.png`,
    );
    await page.screenshot({ path: screenshotPath, fullPage: true });
    await testInfo.attach(`presentation-${locale}-${testInfo.project.name}`, {
      path: screenshotPath,
      contentType: "image/png",
    });
    await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  });
}
