import { expect, test } from "@playwright/test";

for (const [width, height, locale] of [[390, 844, "pt"], [375, 667, "en"]] as const) {
  test(`find Bit Art and advance by touch at ${width} × ${height} in ${locale}`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true });
    try {
      await page.goto("/#/machine");
      await page.locator("[data-tools] select").selectOption(locale);
      const art = page.locator("[data-cart-cover=art]");
      await expect(art).toBeInViewport({ ratio: 1 });
      await art.tap();
      await page.locator("[data-art-ops] button").first().tap();
      const next = page.locator("[data-art-actions] [data-go]");
      await expect(next).toBeInViewport({ ratio: 1 });
      await expect(page.locator("[data-picture=target]")).toBeInViewport({ ratio: 1 });
      await next.tap();
      await expect(page.locator("[data-art-top] small")).toContainText("2 / 12");
    } finally {
      await page.close();
    }
  });
}
