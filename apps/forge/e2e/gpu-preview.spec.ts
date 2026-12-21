import { expect, test } from "@playwright/test";

test.use({ locale: "pt-BR", viewport: { width: 390, height: 844 }, hasTouch: true });

test("the Portuguese GPU lesson explains matches on an empty screen", async ({ page }) => {
  await page.goto("/#/machine/render");
  await expect(page.getByText("Sua GPU desenha uma cena", { exact: true }).first()).toBeVisible();
  const preview = page.locator(".gpu-preview");
  await expect(preview.getByRole("img", { name: "Meta" })).toBeVisible();
  await expect(preview.getByRole("img", { name: "Sua tela" })).toBeVisible();
  const meter = preview.getByRole("status");
  await expect(meter).toContainText("36/256");
  await expect(meter).toContainText("A tela começa preta");
});
