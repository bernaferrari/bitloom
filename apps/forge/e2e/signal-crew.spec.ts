import { expect, test, type Page } from "@playwright/test";

async function launch(page: Page) {
  await page.goto("/#/machine/play");
  await page.locator("[data-more-games] summary").click();
  await page.locator("[data-crew-start]").click();
  const crew = page.getByRole("dialog", { name: "Signal Crew" });
  await expect(crew).toBeVisible();
  return crew;
}
test("broadcast, inspect signals, use guided edits, and retain the shortest working program", async ({
  page,
}) => {
  const lab = await launch(page);
  const step = lab.locator("[data-crew-step]");
  const check = lab.locator("[data-crew-check]");
  const code = lab.locator("textarea");
  const status = lab.getByRole("status");
  const stars = lab.locator("[data-crew-tabs] button").filter({ hasText: "★" });
  await lab.locator("[data-crew-legend] button").nth(1).click();
  await expect(code).toHaveValue("LDI(1, R0)\nOUT(R0)");
  await step.click();
  await expect(code).toHaveAttribute("data-active-line", "1");
  await expect(lab.locator("[data-crew-flow]")).toHaveText("1 → R0");
  await lab.locator("[data-crew-run]").click();
  await expect(status).toContainText("3/3");
  await expect(stars).toHaveCount(1);
  await lab.getByRole("slider").press("Home");
  await expect(lab.locator('[data-cleared="true"]')).toHaveCount(0);
  await check.click();
  await lab.locator("[data-crew-next]").click();
  await check.click();
  await expect(status).toContainText("2/6");
  await lab.locator("[data-crew-choices] button").nth(1).click();
  await expect(code).toHaveValue("IN(R0)\nOUT(R0)");
  await step.click();
  await lab.locator("[data-crew-board]").last().click();
  await expect(lab.locator("[data-crew-flow]")).toContainText("IN 3 → R0");
  await step.click();
  await expect(status).toContainText("6/6");
  await code.fill("IN(R0)\nOUT(R0)\nHALT()");
  await check.click();
  await expect(lab.locator("[data-crew-best]")).toContainText("2");
  await code.fill("IN(R7)");
  await check.click();
  await expect(status).toContainText("Line 1");
  await page.reload();
  await page.locator("[data-more-games] summary").click();
  await page.locator("[data-crew-start]").click();
  await expect(stars).toHaveCount(2);
  await expect(code).toHaveValue("IN(R7)");
  await lab.locator("[data-crew-best]").click();
  await expect(code).toHaveValue("IN(R0)\nOUT(R0)");
  await lab.getByRole("button", { name: "Back to draft" }).click();
  await expect(code).toHaveValue("IN(R7)");
  await page.keyboard.press("Escape");
  await expect(lab).toHaveCount(0);
  await expect(page.locator("[data-crew-start]")).toBeFocused();
});
test("a new input exposes overfitting and preserves the regular assembly draft", async ({
  page,
}) => {
  await page.goto("/#/machine/play");
  await page.locator("[data-code-game]").click();
  const program = page.locator("[data-arcade-program]");
  await program.locator("textarea").fill("IN(R1)\nHALT()");
  await program.locator("[data-arcade-help] summary").click();
  await program.locator("[data-crew-start]").click();
  const lab = page.getByRole("dialog", { name: "Signal Crew" });
  await lab.locator("[data-crew-tabs] button").nth(3).click();
  await lab
    .locator("textarea")
    .fill(
      "IN(R0)\nLDI(2,R1)\nCMPEQ(R0,R1,R1)\nADDC(R0,1,R0)\nADD(R0,R1,R0)\nANDC(R0,3,R0)\nOUT(R0)",
    );
  await lab.locator("[data-crew-run]").click();
  await expect(lab.getByRole("status")).toContainText("5/6");
  await lab.locator("[data-crew-next]").click();
  await expect(lab.locator("[data-crew-pages]")).toContainText("4–6");
  await expect(lab.locator('[data-crew-board][aria-pressed="true"]')).toContainText("Echo");
  await lab.getByRole("button", { name: "Starter code" }).click();
  await lab.locator("[data-crew-choices] button").last().click();
  await lab.locator("[data-crew-check]").click();
  await expect(lab.getByRole("status")).toContainText("6/6");
  await lab.getByRole("button", { name: "Use this code" }).click();
  await page.keyboard.press("Escape");
  await expect(program.locator("textarea")).toHaveValue("IN(R1)\nHALT()");
  await program.locator("[data-crew-start]").click();
  await expect(lab.locator("textarea")).toHaveValue(/ANDC\(R0, 3, R0\)/);
});
test("finish all 144 routes, rewind different instruction paths, and return to the complete campaign", async ({
  page,
}) => {
  const lab = await launch(page);
  const next = lab.locator("[data-crew-next]");
  const check = lab.locator("[data-crew-check]");
  await lab.locator("[data-crew-legend] button").nth(1).click();
  await check.click();
  for (const patch of [1, 2, 2, 2, 1]) {
    await next.click();
    await lab.locator("[data-crew-choices] button").nth(patch).click();
    await check.click();
    await expect(lab.locator("[data-crew-feedback]")).toHaveAttribute("data-success", "true");
  }
  await lab.getByRole("slider").press("Home");
  await lab.getByRole("slider").press("ArrowRight");
  await lab.getByRole("slider").press("ArrowRight");
  await lab.getByRole("slider").press("ArrowRight");
  await expect(lab.locator("textarea")).toHaveAttribute("data-active-line", "3");
  await lab.locator("[data-crew-board]").nth(1).click();
  await expect(lab.locator("textarea")).toHaveAttribute("data-active-line", "5");
  await check.click();
  for (const source of [
    "IN(R1)\nIN(R0)\nloop: OUT(R0)\nADDC(R0,1,R0)\nANDC(R0,3,R0)\nADDC(R1,-1,R1)\nBNE(R1,loop)",
    "loop: IN(R0)\nADDC(R0,1,R1)\nBEQ(R1,done)\nOUT(R0)\nBR(loop)\ndone: HALT()",
    "loop: IN(R0)\nADDC(R0,1,R1)\nBEQ(R1,done)\nANDC(R0,4,R1)\nBEQ(R1,move)\nOUT(R1)\nmove: ANDC(R0,3,R0)\nOUT(R0)\nBR(loop)\ndone: HALT()",
  ]) {
    await next.click();
    await lab.locator("textarea").fill(source);
    await check.click();
    await expect(lab.locator("[data-crew-feedback]")).toHaveAttribute("data-success", "true");
  }
  await expect(lab.getByRole("status")).toContainText("18/18");
  await expect(lab.getByRole("status")).toContainText("All nine missions cleared!");
  await expect(next).toHaveText("Try mastery");
  await next.click();
  const editor = lab.locator("textarea");
  await expect(editor).toHaveValue("");
  await expect(lab.locator("[data-crew-clue]")).toHaveCount(0);
  await lab.locator("[data-crew-ref]").click();
  const ops = lab.locator("[data-crew-ops]");
  await ops.getByRole("button", { name: /IN\(R0\)/ }).click();
  await expect(editor).toHaveValue("IN(R0)");
  await expect(editor).toBeFocused();
  await lab.locator("[data-crew-hint]").click();
  await expect(lab.locator("[data-crew-clue]")).toContainText("SHR");
  await expect(ops).toHaveCount(0);
  const solutions = [
    "IN(R0)\nLDI(4,R1)\nloop: ANDC(R0,3,R2)\nOUT(R2)\nLDI(2,R2)\nSHR(R0,R2,R0)\nADDC(R1,-1,R1)\nBNE(R1,loop)",
    "IN(R0)\npush: IN(R1)\nST(R1,0,R2)\nADDC(R2,1,R2)\nADDC(R0,-1,R0)\nBNE(R0,push)\npop: ADDC(R2,-1,R2)\nLD(R2,0,R1)\nOUT(R1)\nBNE(R2,pop)",
    "push: IN(R0)\nADDC(R0,1,R1)\nBEQ(R1,pop)\nST(R0,0,R2)\nADDC(R2,1,R2)\nBR(push)\npop: ADDC(R2,-1,R2)\nLD(R2,0,R0)\nANDC(R0,4,R1)\nBEQ(R1,move)\nOUT(R1)\nmove: ANDC(R0,3,R0)\nOUT(R0)\nBNE(R2,pop)",
  ];
  for (const [i, source] of solutions.entries()) {
    if (i > 0) {
      await next.click();
      await expect(editor).toHaveValue("");
      await expect(lab.locator("[data-crew-clue]")).toHaveCount(0);
    }
    await editor.fill(source);
    await check.click();
    await expect(lab.getByRole("status")).toContainText("18/18");
  }
  await expect(lab.getByRole("status")).toContainText("Crew complete!");
  await expect(lab.getByRole("status")).toContainText("★ 12/12");
  await next.click();
  const report = lab.locator("[data-crew-report]");
  await expect(report).toBeVisible();
  await expect(report.locator("[data-crew-stats]")).toContainText("144/144");
  await expect(report.locator("[data-earned=true]")).toHaveCount(12);
  await report.locator("[data-crew-exit]").click();
  await expect(lab).toHaveCount(0);
  await page.reload();
  await page.locator("[data-more-games] summary").click();
  await page.locator("[data-crew-start]").click();
  await expect(lab.locator("[data-crew-tabs] button").filter({ hasText: "★" })).toHaveCount(12);
  await expect(editor).toHaveValue(solutions[2]!);
});
test("unrolling a loop earns a speed record without replacing the compact solution", async ({
  page,
}) => {
  const lab = await launch(page);
  await lab.locator("[data-crew-tabs] button").nth(4).click();
  await lab.locator("[data-crew-choices] button").nth(2).click();
  await lab.locator("[data-crew-check]").click();
  await expect(lab.locator("[data-crew-timing]")).toContainText("17 steps");
  await lab.locator("textarea").fill("IN(R0)\nOUT(R0)\n".repeat(4));
  await lab.locator("[data-crew-check]").click();
  await expect(lab.locator("[data-crew-timing]")).toContainText("8 steps");
  await expect(lab.locator("[data-crew-best]")).toContainText("Shortest · 5");
  await expect(lab.locator("[data-crew-fast]")).toContainText("Fastest · 8");
});
