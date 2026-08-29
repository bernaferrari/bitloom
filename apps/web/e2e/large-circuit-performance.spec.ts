import { expect, test, type CDPSession } from "@playwright/test";
import { openBlankProject, primaryShortcut } from "./helpers";

const LARGE_COMPONENT_COUNT = 10_000;
const HYDRATION_BUDGET_MS = 10_000;
const MUTATION_P95_BUDGET_MS = 50;
const ERC_NAVIGATION_BUDGET_MS = 250;
const VISIBLE_OBJECT_BUDGET = 2_020; // 2k document objects plus the fixed Living Device scaffold.
const PEAK_HEAP_BUDGET_MIB = 150;
const RETAINED_HEAP_BUDGET_MIB = 75;

function percentile(samples: number[], fraction: number): number {
  const sorted = [...samples].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))]!;
}

async function jsHeapUsedBytes(session: CDPSession): Promise<number> {
  const { metrics } = (await session.send("Performance.getMetrics")) as {
    metrics: Array<{ name: string; value: number }>;
  };
  return metrics.find((metric) => metric.name === "JSHeapUsedSize")?.value ?? 0;
}

test("keeps 10k-component hydration, wiring, undo, and tree navigation responsive", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "scale timing is recorded on one stable viewport",
  );
  test.setTimeout(120_000);
  const { studio } = await openBlankProject(page, { reducedMotion: true });

  await page.evaluate((componentCount) => {
    const alphabet = "0123456789abcdefghjkmnpqrstvwxyz";
    const makeId = (input: number) => {
      let value = input;
      let encoded = "";
      for (let index = 0; index < 26; index += 1) {
        encoded = alphabet[value % alphabet.length] + encoded;
        value = Math.floor(value / alphabet.length);
      }
      return `cs_${encoded}`;
    };
    const projects = JSON.parse(
      localStorage.getItem("circuit-studio.m0.projects") ?? "{}",
    ) as Record<
      string,
      {
        activeCircuitId: string;
        circuitDocuments: Record<string, { components: unknown[] }>;
      }
    >;
    const project = Object.values(projects)[0]!;
    const circuit = project.circuitDocuments[project.activeCircuitId]!;
    circuit.components = Array.from({ length: componentCount }, (_, index) => ({
      id: makeId(index + 1),
      typeId: "C-BUF",
      position: { x: (index % 100) * 120, y: Math.floor(index / 100) * 80 },
      rotation: 0,
      properties: { label: `Buffer ${index + 1}` },
    }));
    localStorage.setItem("circuit-studio.m0.projects", JSON.stringify(projects));
  }, LARGE_COMPONENT_COUNT);

  const performanceSession = await page.context().newCDPSession(page);
  await performanceSession.send("Performance.enable");
  await performanceSession.send("HeapProfiler.collectGarbage");
  const baselineHeapBytes = await jsHeapUsedBytes(performanceSession);
  let peakHeapBytes = baselineHeapBytes;
  let samplingHeap = true;
  const heapSampler = (async () => {
    while (samplingHeap) {
      try {
        peakHeapBytes = Math.max(peakHeapBytes, await jsHeapUsedBytes(performanceSession));
      } catch {
        // Navigation briefly detaches the execution context; the CDP target remains valid.
      }
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
  })();
  const hydrationStart = Date.now();
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready", {
    timeout: HYDRATION_BUDGET_MS,
  });
  await expect(studio).toHaveAttribute("data-component-count", String(LARGE_COMPONENT_COUNT));
  const hydrationMs = Date.now() - hydrationStart;
  samplingHeap = false;
  await heapSampler;
  await performanceSession.send("HeapProfiler.collectGarbage");
  const retainedHeapBytes = await jsHeapUsedBytes(performanceSession);
  const heapPerformance = {
    baselineMiB: baselineHeapBytes / 1024 / 1024,
    peakMiB: peakHeapBytes / 1024 / 1024,
    retainedMiB: retainedHeapBytes / 1024 / 1024,
  };

  const framePerformance = await page.locator("canvas.circuit-canvas").evaluate(async (canvas) => {
    const rect = canvas.getBoundingClientRect();
    for (let index = 0; index < 120; index += 1) {
      canvas.dispatchEvent(
        new WheelEvent("wheel", {
          bubbles: true,
          cancelable: true,
          clientX: rect.left + rect.width / 2,
          clientY: rect.top + rect.height / 2,
          deltaY: index % 2 === 0 ? 24 : -24,
        }),
      );
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
    return {
      samples: Number(canvas.dataset.renderFrameSamples),
      medianMs: Number(canvas.dataset.renderFrameMedianMs),
      p95Ms: Number(canvas.dataset.renderFrameP95Ms),
      maxMs: Number(canvas.dataset.renderFrameMaxMs),
      jankRate: Number(canvas.dataset.renderFrameJankRate),
      visibleObjects: Number(canvas.dataset.renderVisibleObjects),
    };
  });

  const wireMutationMs = await page.evaluate(async () => {
    const samples: number[] = [];
    for (let index = 0; index < 20; index += 1) {
      const start = performance.now();
      window.dispatchEvent(
        new CustomEvent("circuit-studio:connect-pins", {
          detail: {
            from: { componentIndex: index * 2, pinId: "y" },
            to: { componentIndex: index * 2 + 1, pinId: "a" },
          },
        }),
      );
      samples.push(performance.now() - start);
      await Promise.resolve();
    }
    return samples;
  });
  await expect(studio).toHaveAttribute("data-wire-count", "20");
  const wireMutationP95Ms = percentile(wireMutationMs, 0.95);

  await page.evaluate(() => window.dispatchEvent(new CustomEvent("cs:open-debug")));
  await expect
    .poll(async () => Number(await studio.getAttribute("data-erc-error-count")), {
      timeout: 15_000,
    })
    .toBeGreaterThan(0);
  const ercLocate = page.locator("[data-erc-panel] button").first();
  await expect(ercLocate).toBeVisible();
  const ercNavigationStart = Date.now();
  // Invoke the already-visible control directly so Playwright actionability
  // polling is not part of the editor's measured navigation latency.
  await ercLocate.evaluate((element) => (element as HTMLButtonElement).click());
  await page.waitForFunction(
    () => {
      const studio = document.querySelector<HTMLElement>("[data-hydration-state]");
      const selected = Number(studio?.dataset.selectionCount ?? 0);
      const selectedWire = studio?.dataset.selectedWirePoints;
      return selected > 0 || (selectedWire !== undefined && selectedWire !== "[]");
    },
    { polling: "raf", timeout: 2_000 },
  );
  const ercTrace = await page.evaluate(
    () =>
      (window as unknown as { __csErcLocateTrace?: Record<string, number> }).__csErcLocateTrace ??
      null,
  );
  const ercNavigationMs = ercTrace?.rafMs ?? Date.now() - ercNavigationStart;

  const mutationMs = await page.evaluate(async () => {
    const samples: number[] = [];
    for (let index = 0; index < 20; index += 1) {
      const start = performance.now();
      window.dispatchEvent(
        new CustomEvent("circuit-studio:place-component", {
          detail: { typeId: "C-INPUT", position: { x: 12_500 + index * 80, y: 8_500 } },
        }),
      );
      samples.push(performance.now() - start);
      await Promise.resolve();
    }
    return samples;
  });
  await expect(studio).toHaveAttribute("data-component-count", String(LARGE_COMPONENT_COUNT + 20));
  const mutationP95Ms = percentile(mutationMs, 0.95);

  const undoButton = page.locator("[data-undo]:visible");
  await expect(undoButton).toBeEnabled();
  const undoMs = await undoButton.evaluate((element) => {
    const start = performance.now();
    (element as HTMLButtonElement).click();
    return performance.now() - start;
  });
  await expect(studio).toHaveAttribute("data-component-count", String(LARGE_COMPONENT_COUNT + 19));

  await primaryShortcut(page, "k");
  const palette = page.getByRole("dialog", { name: "Command palette" });
  await palette.getByRole("searchbox", { name: "Search commands" }).fill("open object tree");
  await palette.getByRole("searchbox", { name: "Search commands" }).press("Enter");
  const tree = page.locator("[data-object-tree]");
  await expect(tree).toBeVisible();
  const treeRows = tree.locator("[data-object-row]");
  expect(await treeRows.count()).toBeLessThanOrEqual(20);
  const treeNavigationStart = Date.now();
  const firstComponent = tree.locator("[data-object-component]").first();
  await expect(firstComponent).toBeFocused();
  await firstComponent.press("Enter");
  await expect(studio).toHaveAttribute("data-selection-count", "1");
  await tree.locator("[data-object-root]").focus();
  await page.keyboard.press("End");
  await expect(tree.locator("[data-object-net]").last()).toBeFocused();
  const treeNavigationMs = Date.now() - treeNavigationStart;

  const refreshProfile = await page.evaluate(
    () =>
      (
        window as unknown as {
          __csRefreshProfile?: {
            readMs: number;
            stateMs: number;
            sceneMs: number;
            totalMs: number;
          };
        }
      ).__csRefreshProfile ?? null,
  );
  const measurements = {
    hydrationMs,
    heapPerformance,
    framePerformance,
    wireMutationP95Ms,
    ercNavigationMs,
    ercTrace,
    mutationP95Ms,
    undoMs,
    treeNavigationMs,
    refreshProfile,
  };
  console.log("large-circuit-performance", measurements);
  await testInfo.attach("large-circuit-performance.json", {
    body: JSON.stringify(measurements, null, 2),
    contentType: "application/json",
  });
  expect(hydrationMs).toBeLessThanOrEqual(HYDRATION_BUDGET_MS);
  expect(heapPerformance.peakMiB).toBeLessThanOrEqual(PEAK_HEAP_BUDGET_MIB);
  expect(heapPerformance.retainedMiB).toBeLessThanOrEqual(RETAINED_HEAP_BUDGET_MIB);
  expect(framePerformance.samples).toBeGreaterThanOrEqual(100);
  expect(framePerformance.visibleObjects).toBeLessThanOrEqual(VISIBLE_OBJECT_BUDGET);
  expect(framePerformance.medianMs).toBeLessThanOrEqual(16.7);
  expect(framePerformance.p95Ms).toBeLessThanOrEqual(25);
  expect(framePerformance.jankRate).toBeLessThanOrEqual(0.01);
  expect(wireMutationP95Ms).toBeLessThanOrEqual(MUTATION_P95_BUDGET_MS);
  expect(ercNavigationMs).toBeLessThanOrEqual(ERC_NAVIGATION_BUDGET_MS);
  expect(mutationP95Ms).toBeLessThanOrEqual(MUTATION_P95_BUDGET_MS);
  expect(undoMs).toBeLessThanOrEqual(MUTATION_P95_BUDGET_MS);
  expect(treeNavigationMs).toBeLessThanOrEqual(1_000);
});
