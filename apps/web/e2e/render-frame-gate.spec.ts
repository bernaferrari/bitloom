import { expect, test } from "@playwright/test";
import { openBlankProject } from "./helpers";

// The renderer publishes frame stats from a rolling 120-sample window
// (FramePerformanceWindow), so forcing 130 drawn frames after the simulation
// starts guarantees every sample left in the window postdates sim start.
const FRAME_FLUSH_ITERATIONS = 130;
const MIN_FRAME_SAMPLES = 100;
const CHAIN_COUNT = 10;
const PARTS_PER_CHAIN = 5;
const WIRES_PER_CHAIN = 4;
const COMPONENT_COUNT = CHAIN_COUNT * PARTS_PER_CHAIN; // 50 parts
const WIRE_COUNT = CHAIN_COUNT * WIRES_PER_CHAIN; // 40 wires
const MEDIAN_BUDGET_MS = 10;
const P95_BUDGET_MS = 25;
const JANK_RATE_BUDGET = 0.05;

test("keeps a moderate simulated circuit inside render frame-time budgets", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "frame timing is recorded on one stable desktop viewport",
  );
  test.setTimeout(30_000);
  const { studio } = await openBlankProject(page, { reducedMotion: true });

  // Seed ten INPUT,INPUT,AND,NOT,OUTPUT chains straight into the persisted
  // project document, then reload so hydration and the renderer observe them.
  await page.evaluate(
    ({ chainCount, partsPerChain }) => {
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
      const typeIds = ["C-INPUT", "C-INPUT", "C-AND", "C-NOT", "C-OUTPUT"];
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
      circuit.components = Array.from({ length: chainCount * partsPerChain }, (_, index) => {
        const chain = Math.floor(index / partsPerChain);
        const slot = index % partsPerChain;
        return {
          id: makeId(index + 1),
          typeId: typeIds[slot]!,
          position: { x: slot * 120, y: chain * 80 },
          rotation: 0,
          properties: { label: `chain${chain}-${typeIds[slot]}` },
        };
      });
      localStorage.setItem("circuit-studio.m0.projects", JSON.stringify(projects));
    },
    { chainCount: CHAIN_COUNT, partsPerChain: PARTS_PER_CHAIN },
  );

  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(studio).toHaveAttribute("data-component-count", String(COMPONENT_COUNT));

  // Wire each chain: in0.y→and.a, in1.y→and.b, and.y→not.a, not.y→output.a.
  await page.evaluate(
    async ({ chainCount, partsPerChain }) => {
      for (let chain = 0; chain < chainCount; chain += 1) {
        const base = chain * partsPerChain;
        const links = [
          {
            from: { componentIndex: base, pinId: "y" },
            to: { componentIndex: base + 2, pinId: "a" },
          },
          {
            from: { componentIndex: base + 1, pinId: "y" },
            to: { componentIndex: base + 2, pinId: "b" },
          },
          {
            from: { componentIndex: base + 2, pinId: "y" },
            to: { componentIndex: base + 3, pinId: "a" },
          },
          {
            from: { componentIndex: base + 3, pinId: "y" },
            to: { componentIndex: base + 4, pinId: "a" },
          },
        ];
        for (const link of links) {
          window.dispatchEvent(new CustomEvent("circuit-studio:connect-pins", { detail: link }));
          const { promise, resolve } = Promise.withResolvers<void>();
          setTimeout(resolve, 0);
          await promise;
        }
      }
    },
    { chainCount: CHAIN_COUNT, partsPerChain: PARTS_PER_CHAIN },
  );
  await expect(studio).toHaveAttribute("data-wire-count", String(WIRE_COUNT));

  // Free-run the simulation on the wasm backend.
  await page.locator("[data-dock-run]").click();
  await expect(studio).toHaveAttribute("data-sim-running", "1");
  await expect(studio).not.toHaveAttribute("data-simulation-reason", "wasm-initializing");

  // Flush the rolling frame window with post-sim-start frames using the same
  // gentle zoom oscillation as the large-circuit budget probe.
  const framePerformance = await page
    .locator("canvas.circuit-canvas")
    .evaluate(async (canvas, frameFlushIterations) => {
      const rect = canvas.getBoundingClientRect();
      for (let index = 0; index < frameFlushIterations; index += 1) {
        canvas.dispatchEvent(
          new WheelEvent("wheel", {
            bubbles: true,
            cancelable: true,
            clientX: rect.left + rect.width / 2,
            clientY: rect.top + rect.height / 2,
            deltaY: index % 2 === 0 ? 24 : -24,
          }),
        );
        const { promise, resolve } = Promise.withResolvers<void>();
        requestAnimationFrame(() => resolve());
        await promise;
      }
      return {
        samples: Number(canvas.dataset.renderFrameSamples),
        medianMs: Number(canvas.dataset.renderFrameMedianMs),
        p95Ms: Number(canvas.dataset.renderFrameP95Ms),
        maxMs: Number(canvas.dataset.renderFrameMaxMs),
        jankRate: Number(canvas.dataset.renderFrameJankRate),
        visibleObjects: Number(canvas.dataset.renderVisibleObjects),
      };
    }, FRAME_FLUSH_ITERATIONS);

  const measurements = {
    componentCount: COMPONENT_COUNT,
    wireCount: WIRE_COUNT,
    simRunning: true,
    ...framePerformance,
  };
  console.log("render-frame-gate", measurements);
  await testInfo.attach("render-frame-gate.json", {
    body: JSON.stringify(measurements, null, 2),
    contentType: "application/json",
  });

  expect(framePerformance.samples).toBeGreaterThanOrEqual(MIN_FRAME_SAMPLES);
  // Mount auto-fits the circuit to the viewport, so the whole board is drawn.
  expect(framePerformance.visibleObjects).toBeLessThanOrEqual(COMPONENT_COUNT + WIRE_COUNT);
  // Regression budgets, grounded: the 10k-component probe (2,020 visible
  // objects) passes 16.7ms median / 25ms p95 / 1% jank, so a 90-object scene
  // sits far inside these limits. Tighten from the attached measurements;
  // do not loosen them.
  expect(framePerformance.medianMs).toBeLessThan(MEDIAN_BUDGET_MS);
  expect(framePerformance.p95Ms).toBeLessThan(P95_BUDGET_MS);
  expect(framePerformance.jankRate).toBeLessThan(JANK_RATE_BUDGET);
});
