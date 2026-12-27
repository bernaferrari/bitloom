import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { LOCALES } from "../src/i18n";
import { homeText } from "../src/ui/homeCopy";

async function evidence(page: Page, info: TestInfo, name: string) {
  const path = info.outputPath(`${name}.png`);
  await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(
    path,
    resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`),
  );
}
async function newDraft(page: Page, name: string, kind: "Switch" | "Clock") {
  await page.getByRole("button", { name: "New circuit", exact: true }).click();
  const title = page.getByRole("textbox", { name: "Circuit name", exact: true });
  await title.fill(name);
  await title.press("Enter");
  await page.getByRole("button", { name: "Add part", exact: true }).click();
  const search = page.locator(".cs-part-quick").getByRole("combobox");
  await search.fill(kind);
  await page.getByRole("option", { name: kind, exact: true }).click();
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await expect(page.getByRole("button", { name: `Resume ${name}`, exact: true })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem("forge:locale", "en");
  });
  await page.goto("/#/");
});

test("Home starts or resumes real work before examples and recovers from deleting the newest draft", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const gallery = page.getByRole("button", { name: "Examples", exact: true });
  await expect(gallery).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("button", { name: "New circuit", exact: true })).toBeInViewport({
    ratio: 1,
  });
  await evidence(page, info, "home-workspace-fresh");
  await gallery.click();
  await expect(page).toHaveURL(/#\/library$/);
  await expect(page.getByRole("button", { name: "Open Light chaser" })).toBeInViewport();
  await page.goto("/#/");
  await newDraft(page, "Signal lab", "Switch");
  await newDraft(page, "Clock study", "Clock");
  const resume = page.getByRole("button", { name: "Resume Clock study", exact: true });
  await expect(resume).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("button", { name: "Open Signal lab", exact: true })).toBeInViewport({
    ratio: 1,
  });
  await expect(page.getByRole("button", { name: "New circuit", exact: true })).toBeInViewport({
    ratio: 1,
  });
  const recent = (await page.locator(".cs-home-recents").boundingBox())!;
  const examples = (await page.locator('[data-home-section="examples"]').boundingBox())!;
  expect(recent.y + recent.height).toBeLessThanOrEqual(examples.y);
  await evidence(page, info, "home-workspace-returning");
  const result = await new AxeBuilder({ page })
    .include(".home")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
  ).toEqual([]);
  await resume.focus();
  await resume.press("Enter");
  await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue(
    "Clock study",
  );
  await expect(page.locator(".canvas [data-part].kind-clock")).toHaveCount(1);
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await page.getByRole("button", { name: "More for Clock study", exact: true }).click();
  await page.getByRole("menuitem", { name: "Delete", exact: true }).click();
  await page.getByRole("button", { name: "Delete Clock study", exact: true }).click();
  await expect(page.getByRole("button", { name: "Resume Signal lab", exact: true })).toBeInViewport(
    { ratio: 1 },
  );
  await expect(page.getByRole("button", { name: "More for Clock study", exact: true })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Resume Signal lab", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue(
    "Signal lab",
  );
  await expect(page.locator(".canvas [data-part].kind-switch")).toHaveCount(1);
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await page.getByRole("button", { name: "Build your first pixel", exact: true }).click();
  await expect(page.getByRole("region", { name: "First pixel", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("fresh and returning actions remain readable in six locales on a narrow screen", async ({
  page,
}, info) => {
  await newDraft(page, "Signal lab", "Switch");
  await page.setViewportSize({ width: 390, height: 844 });
  const measurements = [];
  for (const { id: locale } of LOCALES) {
    await page.locator(".cs-home-top .locale-picker select").selectOption(locale);
    const resume = page.getByRole("button", {
      name: homeText(locale, "resumeNamed", { name: "Signal lab" }),
      exact: true,
    });
    const fresh = page.getByRole("button", { name: homeText(locale, "new"), exact: true });
    for (const control of [resume, fresh]) {
      await expect(control).toBeInViewport({ ratio: 1 });
      const box = (await control.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(48);
      expect(box.width).toBeGreaterThanOrEqual(48);
    }

    expect(
      await page
        .locator(".home")
        .evaluate((element) =>
          [
            element,
            ...element.querySelectorAll(".cs-home-top,.cs-home-hero-copy,.cs-home-start-actions"),
          ].every((node) => node.scrollWidth <= node.clientWidth + 1),
        ),
    ).toBe(true);
    measurements.push({
      locale,
      resume: await resume.boundingBox(),
      fresh: await fresh.boundingBox(),
    });
    if (locale === "fr" || locale === "hi")
      await evidence(page, info, `home-workspace-${locale}-narrow`);
  }
  const path = info.outputPath("localized-home-layout.json");
  await writeFile(path, JSON.stringify(measurements, null, 2));
  await info.attach("localized-home-layout", { path, contentType: "application/json" });
  await page.locator(".cs-home-top .locale-picker select").selectOption("en");
  await page.getByRole("button", { name: "More for Signal lab", exact: true }).click();
  await page.getByRole("menuitem", { name: "Delete", exact: true }).click();
  await page.getByRole("button", { name: "Delete Signal lab", exact: true }).click();
  for (const { id: locale } of LOCALES) {
    await page.locator(".cs-home-top .locale-picker select").selectOption(locale);
    await expect(page.locator(".cs-home-start-actions .cs-home-secondary")).toBeInViewport({
      ratio: 1,
    });
    await expect(
      page.getByRole("button", { name: homeText(locale, "new"), exact: true }),
    ).toBeInViewport({ ratio: 1 });
  }
});

test("the light chaser can be reopened from its link without creating a draft", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Open Light chaser" }).click();
  await expect(page).toHaveURL(/#\/example\/scanner$/);
  await page.reload();
  await expect(page.locator("svg.canvas .kind-led")).toHaveCount(8);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(page.locator('svg.canvas .kind-led [data-light-state="high"]')).toHaveCount(1);
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await expect(page.locator(".cs-home-hero")).toBeVisible();
  await expect(page.locator(".cs-home-recents")).toHaveCount(0);
});
