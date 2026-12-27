import { test, expect, type Page } from "@playwright/test";
import { savedRecords } from "./project-records";

const board = {
  id: "lab",
  name: "Lab",
  updatedAt: 1,
  main: "main",
  circuits: {
    main: {
      id: "main",
      name: "Main",
      notes: [],
      parts: [
        { id: "a", kind: "switch", label: "A", x: 0, y: 0, rot: 0, props: {} },
        { id: "y", kind: "led", label: "Y", x: 8, y: 0, rot: 0, props: {} },
      ],
      wires: [{ id: "w", from: { part: "a", pin: "o" }, to: { part: "y", pin: "i" } }],
    },
  },
};
const name = (page: Page) => page.getByRole("textbox", { name: "Circuit name", exact: true });
async function rename(page: Page, label: string) {
  await name(page).fill(label);
  await name(page).press("Enter");
}
async function legacy(page: Page) {
  await page.addInitScript((board) => {
    if (localStorage.getItem("seeded")) return;
    localStorage.setItem("seeded", "1");
    localStorage.setItem("forge:locale", "en");
    localStorage.setItem(
      "forge:projects",
      JSON.stringify([{ id: board.id, name: board.name, parts: 2, updatedAt: 1 }]),
    );
    localStorage.setItem("forge:project:lab", JSON.stringify(board));
  }, board);
  await page.goto("/#/build");
  await expect(name(page)).toHaveValue("Lab");
}
test("migration verifies the complete project and a stale tab cannot overwrite it", async ({
  page,
  context,
}) => {
  await legacy(page);
  const [original] = await savedRecords(page);
  expect(original!.project).toEqual(board);
  expect(await page.evaluate(() => localStorage.getItem("forge:project:lab"))).toBeNull();
  const other = await context.newPage();
  await other.goto("/#/build");
  await expect(name(other)).toHaveValue("Lab");
  await rename(page, "Accepted revision");
  await expect
    .poll(async () => (await savedRecords(page))[0]?.project.name)
    .toBe("Accepted revision");
  await rename(other, "My version");
  await expect(other.locator('[data-save-state="conflict"]')).toContainText(
    "Changed in another tab",
  );
  const download = other.waitForEvent("download");
  await other.getByRole("button", { name: "Download a copy" }).click();
  expect((await download).suggestedFilename()).toContain("forge-save-");
  other.once("dialog", (dialog) => void dialog.accept());
  await other.getByRole("button", { name: "Use saved version" }).click();
  await expect(name(other)).toHaveValue("Accepted revision");
  await page.reload();
  await expect(name(page)).toHaveValue("Accepted revision");
  const [saved] = await savedRecords(page);
  expect(saved!.revision).not.toEqual(original!.revision);
  expect(saved!.project.circuits).toEqual(board.circuits);
});

test("a transaction interrupted after put preserves the last acknowledged revision and lets the student retry", async ({
  page,
}) => {
  await legacy(page);
  const before = await savedRecords(page);
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value: unknown) {
      const request = put.call(this, value);
      if (this.name === "projects") {
        this.transaction.abort();
        IDBObjectStore.prototype.put = put;
      }
      return request;
    };
  });
  await rename(page, "My revision");
  await expect(page.locator('[data-save-state="failed"]')).toContainText("Unsaved");
  expect(await savedRecords(page)).toEqual(before);
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(page.locator('[data-save-state="saved"]')).toBeVisible();
  await page.reload();
  await expect(name(page)).toHaveValue("My revision");
});

test("an unassembled ROM draft and course progress survive reload and a fresh-browser import", async ({
  page,
  browser,
}) => {
  test.setTimeout(150_000);
  await page.goto("/#/riscv");
  const edit = async (p: Page) => {
    if (p.viewportSize()!.width < 1100) await p.locator("[data-machine-popup] > button").click();
    const lab = p.locator("[data-machine-lab]");
    await lab.getByRole("button", { name: /^(Edit|Draft)$/ }).click();
    return lab.getByLabel("RISC-V assembly");
  };
  const code = "addi x1, x0,";
  await (await edit(page)).fill(code);
  await expect(page).toHaveURL(/#\/build$/);
  await expect(page.locator('[data-save-state="saved"]')).toBeVisible();
  const [before] = await savedRecords(page);
  expect(before!.sources?.pipeline).toBe(code);
  await page.reload();
  await expect(await edit(page)).toHaveValue(code);
  await page.evaluate(() => {
    localStorage.setItem("forge:course", '{"alu":["add"]}');
    localStorage.setItem("forge:classroom-owner", "secret");
  });
  await page.goto("/#/");
  await page.getByRole("button", { name: "Saves", exact: true }).click();
  const exporting = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export all progress" }).click();
  const path = await (await exporting).path();
  const fresh = await browser.newPage();
  try {
    await fresh.goto("/#/");
    await fresh.getByRole("button", { name: "Saves", exact: true }).click();
    await fresh.locator("[data-save-dialog] input[type=file]").setInputFiles(path!);
    await fresh.getByRole("button", { name: "Replace progress" }).click();
    await expect(fresh.locator("[data-save-dialog]")).toHaveCount(0);
    await fresh.goto("/#/build");
    await expect(await edit(fresh)).toHaveValue(code);
    const [after] = await savedRecords(fresh);
    expect(after!.project.circuits).toEqual(before!.project.circuits);
    expect(await fresh.evaluate(() => localStorage.getItem("forge:course"))).toBe(
      '{"alu":["add"]}',
    );
    expect(await fresh.evaluate(() => localStorage.getItem("forge:classroom-owner"))).toBeNull();
  } finally {
    await fresh.close();
  }
});

test("quota failure preserves the graded board, exports the unsaved revision and retries after reload", async ({
  page,
  context,
}) => {
  await legacy(page);
  const { grade, parseSpec } = await import("../src/grading/index");
  const spec = parseSpec("A Y\n0 0\n1 1\n");
  const [before] = await savedRecords(page);
  const initial = grade(before!.project, spec);
  expect(initial.score).toBe(2);
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value: unknown, key?: IDBValidKey) {
      if (this.name === "projects") throw new DOMException("No space", "QuotaExceededError");
      return key === undefined ? put.call(this, value) : put.call(this, value, key);
    };
  });
  await rename(page, "Uncommitted");
  await expect(page.locator('[data-save-state="failed"]')).toBeVisible();
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download a copy" }).click();
  const { readFile } = await import("node:fs/promises");
  const downloaded = await downloading;
  const portable = JSON.parse(await readFile(await downloaded.path(), "utf8"));
  expect(JSON.parse(portable.data["forge:project:lab"]).name).toBe("Uncommitted");
  const reopened = await context.newPage();
  await reopened.goto("/#/build");
  await expect(name(reopened)).toHaveValue("Lab");
  const [durable] = await savedRecords(reopened);
  expect(durable).toEqual(before);
  expect(grade(durable!.project, spec).tests).toEqual(initial.tests);
  await reopened.close();
  await page.reload();
  await expect(name(page)).toHaveValue("Uncommitted");
  await expect(page.locator('[data-save-state="saved"]')).toBeVisible();
  const [recovered] = await savedRecords(page);
  expect(recovered!.project.circuits).toEqual(before!.project.circuits);
  expect(grade(recovered!.project, spec).tests).toEqual(initial.tests);
});
