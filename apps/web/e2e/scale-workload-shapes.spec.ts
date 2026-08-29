import { expect, test } from "@playwright/test";
import { openBlankProject } from "./helpers";

const COMPONENT_COUNT = 1_000;

function idFor(index: number): string {
  const alphabet = "0123456789abcdefghjkmnpqrstvwxyz";
  let value = index;
  let encoded = "";
  for (let digit = 0; digit < 26; digit += 1) {
    encoded = alphabet[value % alphabet.length] + encoded;
    value = Math.floor(value / alphabet.length);
  }
  return `shape_${encoded}`;
}

test("keeps wire-heavy and diagnostic-heavy documents observable", async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "shape timing is recorded on one stable viewport",
  );
  test.setTimeout(120_000);
  const { studio } = await openBlankProject(page, { reducedMotion: true });

  await page.evaluate((componentCount) => {
    const projects = JSON.parse(localStorage.getItem("circuit-studio.m0.projects") ?? "{}");
    const project = Object.values(projects)[0] as {
      activeCircuitId: string;
      circuitDocuments: Record<string, { components: unknown[]; wires: unknown[] }>;
    };
    const circuit = project.circuitDocuments[project.activeCircuitId]!;
    circuit.components = Array.from({ length: componentCount }, (_, index) => ({
      id: `shape_${index}`,
      typeId: "C-AND",
      position: { x: (index % 100) * 120, y: Math.floor(index / 100) * 80 },
      rotation: 0,
      properties: { label: `Diagnostic gate ${index + 1}` },
    }));
    circuit.wires = Array.from({ length: componentCount - 1 }, (_, index) => ({
      id: `shape_wire_${index}`,
      points: [
        { x: (index % 100) * 120 + 52, y: Math.floor(index / 100) * 80 + 20 },
        { x: (index % 100) * 120 + 88, y: Math.floor(index / 100) * 80 + 20 },
      ],
      properties: {},
    }));
    localStorage.setItem("circuit-studio.m0.projects", JSON.stringify(projects));
  }, COMPONENT_COUNT);

  const hydrationStart = Date.now();
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready", { timeout: 10_000 });
  await expect(studio).toHaveAttribute("data-component-count", String(COMPONENT_COUNT), {
    timeout: 10_000,
  });
  await expect(studio).toHaveAttribute("data-wire-count", String(COMPONENT_COUNT - 1));

  const canvasMetrics = await page.locator("canvas.circuit-canvas").evaluate(async (canvas) => {
    const rect = canvas.getBoundingClientRect();
    for (let index = 0; index < 90; index += 1) {
      canvas.dispatchEvent(
        new WheelEvent("wheel", {
          bubbles: true,
          cancelable: true,
          clientX: rect.left + rect.width / 2,
          clientY: rect.top + rect.height / 2,
          deltaY: index % 2 === 0 ? 18 : -18,
        }),
      );
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
    return {
      samples: Number(canvas.dataset.renderFrameSamples),
      p95Ms: Number(canvas.dataset.renderFrameP95Ms),
      jankRate: Number(canvas.dataset.renderFrameJankRate),
      visibleObjects: Number(canvas.dataset.renderVisibleObjects),
    };
  });

  await page.evaluate(() => window.dispatchEvent(new CustomEvent("cs:open-debug")));
  await expect(page.locator("[data-simulation-diagnostic]")).toBeVisible();
  await expect
    .poll(async () => Number(await studio.getAttribute("data-erc-error-count")), {
      timeout: 15_000,
    })
    .toBeGreaterThan(0);
  const ercErrors = Number(await studio.getAttribute("data-erc-error-count"));
  const hydrationMs = Date.now() - hydrationStart;
  const waveform = page.locator("[data-waveform-panel]");
  await expect(waveform).toBeVisible();

  const measurements = { hydrationMs, ercErrors, canvasMetrics };
  console.log("scale-workload-shapes", measurements);
  await testInfo.attach("scale-workload-shapes.json", {
    body: JSON.stringify(measurements, null, 2),
    contentType: "application/json",
  });
  expect(hydrationMs).toBeLessThanOrEqual(10_000);
  expect(canvasMetrics.samples).toBeGreaterThanOrEqual(80);
  expect(canvasMetrics.p95Ms).toBeLessThanOrEqual(25);
  expect(canvasMetrics.jankRate).toBeLessThanOrEqual(0.01);
  expect(canvasMetrics.visibleObjects).toBeLessThanOrEqual(1_020);
});
