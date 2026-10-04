import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { dismissWelcome, openBlankProject, primaryShortcut } from "./helpers";

async function runCommand(page: Page, query: string, name?: string) {
  await primaryShortcut(page, "k");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  const search = dialog.getByRole("combobox", { name: "Search commands" });
  await search.fill(query);
  if (name) await dialog.getByRole("option", { name, exact: true }).click();
  else await search.press("Enter");
  await expect(dialog).toBeHidden();
}

async function insertInput(page: Page) {
  await runCommand(page, "insert input", "Insert Input");
}

async function wireFirstTwoComponents(page: Page) {
  await page.locator("canvas.circuit-canvas").focus();
  await page.keyboard.press("Escape");
  await runCommand(page, "open object tree", "Open object tree");
  const rows = page.locator("[data-object-component]");
  await expect(rows.first()).toBeFocused();
  await page.keyboard.press("Shift+Enter");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Shift+Enter");
  await page.keyboard.press("w");
  await page.keyboard.press("Enter");
}

test("workspace states keep saved status quiet and expose real offline/read-only actions", async ({
  page,
}, testInfo) => {
  const { studio, canvas } = await openBlankProject(page);
  await expect(studio).toHaveAttribute("data-document-persisted", "true");
  const bar = page.locator("[data-workspace-statebar]");
  const barBox = await bar.boundingBox();
  const canvasBox = await canvas.boundingBox();
  if (!barBox || !canvasBox) throw new Error("workspace status or canvas has no bounds");
  expect(barBox.height).toBeLessThanOrEqual(1);
  const viewport = page.viewportSize();
  if (!viewport) throw new Error("viewport is unavailable");
  const canvasAreaRatio = (canvasBox.width * canvasBox.height) / (viewport.width * viewport.height);
  expect(canvasAreaRatio).toBeGreaterThanOrEqual(viewport.width >= 1200 ? 0.6 : 0.7);

  await page.evaluate(() => window.dispatchEvent(new Event("offline")));
  await expect(page.locator("[data-workspace-offline]")).toBeVisible();
  const offlineBackup = page.waitForEvent("download");
  await page.locator("[data-workspace-backup]").click();
  await offlineBackup;

  await page.evaluate(() => {
    localStorage.setItem("cs.role", "viewer");
    window.dispatchEvent(new CustomEvent("cs:settings-changed"));
  });
  await expect(page.locator("[data-workspace-readonly]")).toBeVisible();
  const warningBox = await bar.boundingBox();
  if (!warningBox) throw new Error("workspace warnings have no bounds");
  expect(warningBox.y).toBeGreaterThanOrEqual(canvasBox.y);
  expect(warningBox.y + warningBox.height).toBeLessThanOrEqual(canvasBox.y + canvasBox.height);
  const accessibility = await new AxeBuilder({ page })
    .include("[data-workspace-statebar]")
    .analyze();
  expect(accessibility.violations.map(({ id }) => id)).toEqual([]);
  await expect(bar).toHaveScreenshot("workspace-statebar.png", {
    animations: "disabled",
    caret: "hide",
    maxDiffPixelRatio: 0.01,
  });
  await insertInput(page);
  await expect(studio).toHaveAttribute("data-component-count", "0");
});

test("large-document advisory is driven by the live document threshold", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "document threshold is viewport independent",
  );
  const { studio } = await openBlankProject(page);
  await page.evaluate(() => {
    for (let index = 0; index < 1_000; index += 1) {
      window.dispatchEvent(
        new CustomEvent("circuit-studio:place-component", {
          detail: {
            typeId: "C-INPUT",
            position: { x: (index % 50) * 88, y: Math.floor(index / 50) * 64 },
          },
        }),
      );
    }
  });
  await expect(studio).toHaveAttribute("data-component-count", "1000");
  const advisory = page.locator("[data-workspace-large-document]");
  await expect(advisory).toBeVisible();
  await page.locator("[data-workspace-enable-performance]").click();
  await expect(studio).toHaveAttribute("data-perf-mode", "true");
  await expect(advisory).toBeVisible();
  await expect(studio).toHaveAttribute("data-document-persisted", "true", { timeout: 15_000 });
  await page.reload();
  const reloadedStudio = page.locator("[data-component-count]");
  await expect(reloadedStudio).toHaveAttribute("data-hydration-state", "ready");
  await expect(reloadedStudio).toHaveAttribute("data-component-count", "1000");
  await expect(reloadedStudio).toHaveAttribute("data-perf-mode", "true");
  await expect(page.locator("[data-workspace-large-document]")).toBeVisible();
});

test("free-play mode survives an ordinary close and reopen", async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "workspace mode is viewport independent",
  );
  const { studio } = await openBlankProject(page);
  const projectUrl = page.url();
  await insertInput(page);
  await expect(studio).toHaveAttribute("data-component-count", "1");
  await expect(studio).toHaveAttribute("data-document-persisted", "true");
  await page.goto("/");
  await page.goto(projectUrl);
  const reopened = page.locator("[data-component-count]");
  await expect(reopened).toHaveAttribute("data-hydration-state", "ready");
  await expect(reopened).toHaveAttribute("data-component-count", "1");
  await expect(reopened).toHaveAttribute("data-wire-count", "0");
});

test("hydration is a real mutation boundary", async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "hydration behavior is viewport independent",
  );
  await page.addInitScript(() => {
    const factory = window.indexedDB;
    const open = factory.open.bind(factory);
    let releaseRequested = false;
    let releaseSuccess: (() => void) | undefined;
    Object.defineProperty(factory, "open", {
      configurable: true,
      value: (...args: Parameters<IDBFactory["open"]>) => {
        const inner = open(...args);
        const wrapper: Partial<IDBOpenDBRequest> = {};
        Object.defineProperties(wrapper, {
          result: { get: () => inner.result },
          error: { get: () => inner.error },
          readyState: { get: () => inner.readyState },
          transaction: { get: () => inner.transaction },
        });
        inner.onupgradeneeded = (event) =>
          wrapper.onupgradeneeded?.call(wrapper as IDBOpenDBRequest, event);
        inner.onerror = (event) => wrapper.onerror?.call(wrapper as IDBOpenDBRequest, event);
        inner.onblocked = (event) => wrapper.onblocked?.call(wrapper as IDBOpenDBRequest, event);
        inner.onsuccess = (event) => {
          releaseSuccess = () => wrapper.onsuccess?.call(wrapper as IDBOpenDBRequest, event);
          if (releaseRequested) releaseSuccess();
        };
        return wrapper as IDBOpenDBRequest;
      },
    });
    (window as unknown as { releaseWorkspaceIdb: () => void }).releaseWorkspaceIdb = () => {
      releaseRequested = true;
      releaseSuccess?.();
    };
  });

  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
  await dismissWelcome(page);
  await page.locator("[data-home-blank], [data-home-new-project]").first().click();
  const studio = page.locator("[data-component-count]");
  await expect(studio).toHaveAttribute("data-hydration-state", "loading");
  await expect(studio).toHaveAttribute("inert", "");
  await insertInput(page);
  await expect(studio).toHaveAttribute("data-component-count", "0");

  await page.evaluate(() =>
    (window as unknown as { releaseWorkspaceIdb: () => void }).releaseWorkspaceIdb(),
  );
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await insertInput(page);
  await expect(studio).toHaveAttribute("data-component-count", "1");
});

test("IndexedDB failure is distinct from an empty circuit and offers recovery actions", async ({
  browser,
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "persistence behavior is viewport independent",
  );
  await page.addInitScript(() => {
    if (localStorage.getItem("__workspace_idb_fault") === "off") return;
    const original = window.indexedDB;
    Object.defineProperty(window, "indexedDB", { configurable: true, value: undefined });
    (window as unknown as { restoreWorkspaceIdb: () => void }).restoreWorkspaceIdb = () =>
      Object.defineProperty(window, "indexedDB", { configurable: true, value: original });
  });
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
  await dismissWelcome(page);
  await page.locator("[data-home-blank], [data-home-new-project]").first().click();
  const studio = page.locator("[data-component-count]");
  await expect(studio).toHaveAttribute("data-hydration-state", "error");
  await expect(page.locator("[data-workspace-persistence-error]")).toHaveAttribute("role", "alert");
  await insertInput(page);
  await runCommand(page, "insert not", "Insert NOT");
  await wireFirstTwoComponents(page);
  await expect(studio).toHaveAttribute("data-component-count", "2");
  await expect(studio).toHaveAttribute("data-wire-count", "1");
  await expect
    .poll(
      async () =>
        JSON.parse((await studio.getAttribute("data-observed-values")) ?? "[]") as {
          typeId: string;
        }[],
    )
    .toEqual(
      expect.arrayContaining([
        expect.objectContaining({ typeId: "C-INPUT" }),
        expect.objectContaining({ typeId: "C-NOT" }),
      ]),
    );
  const backupEvent = page.waitForEvent("download");
  await page.locator("[data-workspace-error-backup]").click();
  const backup = await backupEvent;
  const backupPath = await backup.path();
  if (!backupPath) throw new Error("recovery backup has no file path");
  const downloaded = JSON.parse(await readFile(backupPath, "utf8")) as {
    projects: {
      id: string;
      activeCircuitId: string;
      circuitDocuments: Record<
        string,
        {
          components: { id: string; typeId: string }[];
          wires: { id: string }[];
        }
      >;
    }[];
  };
  const downloadedProject = downloaded.projects[0];
  const downloadedCircuit = downloadedProject?.circuitDocuments[downloadedProject.activeCircuitId];
  expect(downloadedCircuit?.components.map(({ typeId }) => typeId)).toEqual(["C-INPUT", "C-NOT"]);
  expect(downloadedCircuit?.wires).toHaveLength(1);
  const currentRevision = await studio.getAttribute("data-document-revision");
  await page.evaluate(() =>
    (window as unknown as { restoreWorkspaceIdb: () => void }).restoreWorkspaceIdb(),
  );
  await page.locator("[data-workspace-retry]").click();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(studio).toHaveAttribute("data-persisted-revision", currentRevision!);
  const fallbackComponentCount = await page.evaluate(() => {
    const projects = JSON.parse(
      localStorage.getItem("circuit-studio.m0.projects") ?? "{}",
    ) as Record<
      string,
      {
        activeCircuitId: string;
        circuitDocuments: Record<string, { components: unknown[] }>;
      }
    >;
    const project = Object.values(projects)[0];
    return (
      project?.circuitDocuments[project.activeCircuitId]?.components.map(
        (component) => (component as { typeId: string }).typeId,
      ) ?? []
    );
  });
  expect(fallbackComponentCount).toEqual(["C-INPUT", "C-NOT"]);

  const recoveryContext = await browser.newContext({
    baseURL: new URL(page.url()).origin,
    viewport: page.viewportSize() ?? { width: 1440, height: 900 },
  });
  const recoveryPage = await recoveryContext.newPage();
  await recoveryPage.goto("/");
  await recoveryPage.evaluate(() => {
    sessionStorage.setItem("cs:mission:other-project", "sf.and");
    sessionStorage.setItem("cs:seed:other-project", "and");
  });
  await dismissWelcome(recoveryPage);
  await recoveryPage.locator("[data-home-destination='recovery']").click();
  await expect(recoveryPage.locator("[data-home-destination-panel='recovery']")).toBeVisible();
  const importChooser = recoveryPage.waitForEvent("filechooser");
  await recoveryPage.locator("[data-home-backup-import]").click();
  const chooser = await importChooser;
  const restoredReload = recoveryPage.waitForEvent("load");
  await chooser.setFiles(backupPath);
  await restoredReload;
  const importedCircuit = await recoveryPage.evaluate((projectId) => {
    const projects = JSON.parse(
      localStorage.getItem("circuit-studio.m0.projects") ?? "{}",
    ) as Record<
      string,
      {
        activeCircuitId: string;
        circuitDocuments: Record<string, { components: { typeId: string }[]; wires: unknown[] }>;
      }
    >;
    const project = projects[projectId];
    return project?.circuitDocuments[project.activeCircuitId] ?? null;
  }, downloadedProject!.id);
  expect(importedCircuit?.components.map(({ typeId }) => typeId)).toEqual(["C-INPUT", "C-NOT"]);
  expect(importedCircuit?.wires).toHaveLength(1);
  await recoveryPage.goto(`/project/${downloadedProject!.id}`);
  const restoredStudio = recoveryPage.locator("[data-component-count]");
  await expect(restoredStudio).toHaveAttribute("data-hydration-state", "ready");
  const restoredDiagnostic = await recoveryPage.evaluate(
    (projectId) => ({
      observed: document
        .querySelector("[data-component-count]")
        ?.getAttribute("data-observed-values"),
      stored: JSON.parse(localStorage.getItem("circuit-studio.m0.projects") ?? "{}")[projectId],
    }),
    downloadedProject!.id,
  );
  expect(
    restoredDiagnostic.stored.circuitDocuments[restoredDiagnostic.stored.activeCircuitId]
      .components,
  ).toHaveLength(2);
  await expect(restoredStudio).toHaveAttribute("data-component-count", "2");
  await expect(restoredStudio).toHaveAttribute("data-wire-count", "1");
  await expect
    .poll(
      async () =>
        JSON.parse((await restoredStudio.getAttribute("data-component-ids")) ?? "[]") as string[],
    )
    .toEqual(expect.arrayContaining(downloadedCircuit!.components.map(({ id }) => id)));
  await expect
    .poll(
      async () =>
        JSON.parse((await restoredStudio.getAttribute("data-wire-ids")) ?? "[]") as string[],
    )
    .toEqual(downloadedCircuit!.wires.map(({ id }) => id));
  await expect
    .poll(
      async () =>
        JSON.parse((await restoredStudio.getAttribute("data-observed-values")) ?? "[]") as {
          typeId: string;
        }[],
    )
    .toEqual(
      expect.arrayContaining([
        expect.objectContaining({ typeId: "C-INPUT" }),
        expect.objectContaining({ typeId: "C-NOT" }),
      ]),
    );
  await recoveryContext.close();
});
