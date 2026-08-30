import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const destinationLabels = {
  en: ["Projects", "Learn", "Support", "Recovery", "Store & status"],
  "pt-BR": ["Projetos", "Aprender", "Suporte", "Recuperação", "Loja e status"],
} as const;

async function assertReadableNavigation(page: Page, locale: keyof typeof destinationLabels) {
  const navigation = page.locator("[data-home-destination-nav]");
  await expect(navigation.getByRole("button")).toHaveCount(5);
  const geometry = await navigation.evaluate((element) => {
    const buttons = [...element.querySelectorAll<HTMLButtonElement>("button")];
    const bounds = buttons.map((button) => {
      const rect = button.getBoundingClientRect();
      return {
        text: button.textContent?.trim() ?? "",
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
        scrollHeight: button.scrollHeight,
        clientHeight: button.clientHeight,
      };
    });
    const collisions = bounds.flatMap((current, index) => {
      const next = bounds[index + 1];
      if (!next) return [];
      const sameRow = Math.min(current.bottom, next.bottom) - Math.max(current.top, next.top) > 0;
      return sameRow && current.right > next.left + 0.5
        ? [`${current.text} overlaps ${next.text}`]
        : [];
    });
    return {
      labels: bounds.map(({ text }) => text),
      collisions,
      wrapped: bounds
        .filter(({ scrollHeight, clientHeight }) => scrollHeight > clientHeight + 1)
        .map(({ text }) => text),
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
    };
  });

  expect(geometry.labels).toEqual(destinationLabels[locale]);
  expect(geometry.collisions).toEqual([]);
  expect(geometry.wrapped).toEqual([]);
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.clientWidth + 1);
}

test("home navigation stays readable in English and Portuguese", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("circuit-studio.locale", "en");
  });
  await page.reload();
  await page.locator("[data-welcome-browse]").click();
  await assertReadableNavigation(page, "en");

  await page.evaluate(() => localStorage.setItem("circuit-studio.locale", "pt-BR"));
  await page.reload();
  await assertReadableNavigation(page, "pt-BR");

  const accessibility = await new AxeBuilder({ page }).include(".cs-home-header").analyze();
  expect(
    accessibility.violations
      .filter(({ impact }) => impact === "critical" || impact === "serious")
      .map(({ id, impact }) => `${id} (${impact})`),
  ).toEqual([]);

  await expect(page).toHaveScreenshot("home-primary-pt.png", {
    animations: "disabled",
    fullPage: true,
  });

  testInfo.annotations.push({
    type: "viewport",
    description: `${testInfo.project.name}: EN/PT navigation geometry and PT production paint`,
  });
});
