import { expect, test } from "@playwright/test";
import { openBlankProject } from "./helpers";

const NOT_COUNT = 500;

test("runs a large stateless packed graph in the revision-tagged worker", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "worker behavior is viewport independent",
  );
  test.setTimeout(120_000);
  const { studio } = await openBlankProject(page, { reducedMotion: true });

  await page.evaluate((notCount) => {
    const projects = JSON.parse(localStorage.getItem("circuit-studio.m0.projects") ?? "{}");
    const project = Object.values(projects)[0] as {
      activeCircuitId: string;
      circuitDocuments: Record<string, { components: unknown[]; wires: unknown[] }>;
    };
    const circuit = project.circuitDocuments[project.activeCircuitId]!;
    const properties = (label: string, inputValue?: string) => ({
      label,
      variant: "default",
      locked: false,
      zIndex: 0,
      layerId: "L0",
      ...(inputValue === undefined ? {} : { inputValue }),
    });
    const components = [
      {
        id: "worker-input",
        typeId: "C-BUS4-INPUT",
        position: { x: 0, y: 0 },
        rotation: 0,
        properties: properties("Worker input", "0000"),
      },
      ...Array.from({ length: notCount }, (_, index) => ({
        id: `worker-not-${index}`,
        typeId: "C-BUS4-NOT",
        position: { x: 100 + index * 100, y: 0 },
        rotation: 0,
        properties: properties(`NOT ${index + 1}`),
      })),
      {
        id: "worker-output",
        typeId: "C-BUS4-OUTPUT",
        position: { x: 100 + notCount * 100, y: 0 },
        rotation: 0,
        properties: properties("Worker output"),
      },
    ];
    const wire = (
      id: string,
      x1: number,
      x2: number,
      startComponentId: string,
      startPinId: string,
      endComponentId: string,
      endPinId: string,
    ) => ({
      id,
      points: [
        { x: x1, y: 16 },
        { x: x2, y: 16 },
      ],
      properties: {
        bitWidth: 4,
        startComponentId,
        startPinId,
        startRole: "source",
        endComponentId,
        endPinId,
        endRole: "target",
      },
    });
    const wires = [
      wire("worker-wire-0", 72, 100, "worker-input", "y", "worker-not-0", "a"),
      ...Array.from({ length: notCount - 1 }, (_, index) => {
        const current = `worker-not-${index}`;
        const next = `worker-not-${index + 1}`;
        const outputX = 100 + index * 100 + 72;
        return wire(`worker-wire-${index + 1}`, outputX, outputX + 28, current, "y", next, "a");
      }),
      wire(
        `worker-wire-${notCount}`,
        100 + (notCount - 1) * 100 + 72,
        100 + notCount * 100,
        `worker-not-${notCount - 1}`,
        "y",
        "worker-output",
        "a",
      ),
    ];
    circuit.components = components;
    circuit.wires = wires;
    localStorage.setItem("circuit-studio.m0.projects", JSON.stringify(projects));
  }, NOT_COUNT);

  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready", { timeout: 15_000 });
  await expect(studio).toHaveAttribute("data-component-count", String(NOT_COUNT + 2), {
    timeout: 15_000,
  });
  await expect(studio).toHaveAttribute("data-wire-count", String(NOT_COUNT + 1), {
    timeout: 15_000,
  });

  await page.locator("[data-dock-run]").click();
  await expect(studio).toHaveAttribute("data-simulation-execution", "worker", { timeout: 15_000 });
  await expect(studio).toHaveAttribute("data-simulation-backend", "js");
  await expect(studio).toHaveAttribute(
    "data-simulation-reason",
    "large-packed-combinational-graph",
  );
  await expect
    .poll(async () => {
      const observed = JSON.parse(
        (await studio.getAttribute("data-observed-values")) ?? "[]",
      ) as Array<{
        typeId: string;
        value: string;
      }>;
      return observed.find((component) => component.typeId === "C-BUS4-OUTPUT")?.value;
    })
    .toBe("0000");

  await page.locator("[data-dock-more]").click();
  await page.locator("[data-dock-debug]").click();
  await expect(page.locator("[data-simulation-diagnostic]")).toContainText("worker");
});
