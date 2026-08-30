import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const CERTIFICATION = [
  "sf.blink",
  "sf.and",
  "sf.mux21",
  "sf.half-add",
  "sf.full-add",
  "sf.cmp-eq",
  "sf.code-and",
  "sf.cmos-inv",
  "sf.or-static",
  "sf.voltage",
  "sf.fsm-door",
  "sf.fsm-toggle",
  "sf.shift-reg",
  "sf.gate1-boss",
  "sf.reg-hold",
  "sf.timing-delay",
  "sf.rv32i-sum",
];

async function openLearn(page: Page) {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
  await page.locator("[data-welcome-browse]").click();
  await page.locator("[data-home-destination='learn']").click();
  await expect(page.locator("[data-learn-overview]")).toBeVisible();
}

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "chromium-1280x800", "Three product target viewports only");
  await openLearn(page);
});

test("first-time learner sees one next action and an ordered path", async ({ page }) => {
  const overview = page.locator("[data-learn-overview]");
  await expect(overview.locator("[data-learn-next-action]")).toHaveText(/Start certification/);
  await expect(overview.locator(".cs-btn--primary")).toHaveCount(1);
  await expect(overview.locator("[data-learn-stage]")).toHaveCount(6);
  await expect(overview.locator("[data-learn-stage][data-status='up-next']")).toHaveCount(1);
  await expect(overview.locator("[data-learn-stage][data-status='locked']")).toHaveCount(5);

  const visibleCopy = await overview.innerText();
  expect(visibleCopy).not.toMatch(/\bLaw:/i);
  expect(visibleCopy).not.toMatch(/Living Device/i);

  const accessibility = await new AxeBuilder({ page }).include(".cs-home").analyze();
  expect(
    accessibility.violations
      .filter(({ impact }) => impact === "critical" || impact === "serious")
      .map(({ id, impact }) => `${id} (${impact})`),
  ).toEqual([]);

  const touchFloors = await overview.evaluate((root) => {
    if (!matchMedia("(pointer: coarse)").matches) return [];
    return [...root.querySelectorAll<HTMLElement>("button,a[href]")]
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && (rect.width < 44 || rect.height < 44);
      })
      .map((element) => element.textContent?.trim());
  });
  expect(touchFloors).toEqual([]);

  await expect(page).toHaveScreenshot("learn-first-time.png", { animations: "disabled" });

  const detail = page.locator(".cs-learn-depth");
  await detail.locator(":scope > summary").focus();
  await page.keyboard.press("Enter");
  await expect(detail).toHaveAttribute("open", "");
  await page.keyboard.press("Enter");
  await expect(detail).not.toHaveAttribute("open", "");
});

test("returning learner resumes the current stage without losing the map", async ({ page }) => {
  await page.evaluate((completed) => {
    localStorage.setItem(
      "circuit-studio.campaign.v1",
      JSON.stringify({
        completed: [...completed, "sf.alu-or", "sf.or-cover"],
        certificationComplete: true,
        gate1StaticReady: true,
      }),
    );
  }, CERTIFICATION);
  await page.reload();

  const overview = page.locator("[data-learn-overview]");
  await expect(overview).toBeVisible();
  await expect(overview.locator("[data-learn-next-action]")).toHaveText(/Continue project/);
  await expect(overview.locator("[data-learn-stage][data-status='current']")).toHaveCount(1);
  await expect(overview.locator("[role='progressbar']")).not.toHaveAttribute("aria-valuenow", "0");
  await expect(page).toHaveScreenshot("learn-returning.png", { animations: "disabled" });
});
