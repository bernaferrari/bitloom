import { test, expect } from "@playwright/test";
import { levelById } from "../src/game/levels";
import { referenceProject } from "../src/game/typicalScores";

test("the saved three-key chip opens and closes the vault, one input at a time", async ({
  page,
}) => {
  const { main, circuits } = referenceProject(levelById("and3")!);
  await page.addInitScript(
    (progress) => localStorage.setItem("forge:progress", JSON.stringify(progress)),
    { and3: { main, circuits, solvedAt: 1, best: 4 } },
  );
  await page.goto("/#/machine/test");
  const screen = page.locator("[data-vault-screen]");
  await expect(screen).toContainText("Vault locked");
  for (const key of ["C", "A", "B"]) {
    await expect(screen).toContainText("Y=0");
    await screen.getByRole("button", { name: key + " 0", exact: true }).click();
  }
  await expect(screen).toContainText("Vault open · Y=1");
  await expect(page.locator("[data-result]")).toContainText("A=1 B=1 C=1");
  await screen.getByRole("button", { name: "A 1" }).click();
  await expect(screen).toContainText("Vault locked · Y=0");
});
