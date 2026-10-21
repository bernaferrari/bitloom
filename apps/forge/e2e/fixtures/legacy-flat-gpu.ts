import { expect, type Page } from "@playwright/test";
import type { Part, Project } from "../../src/model/types";

/**
 * Frozen pre-hierarchy raster graph. Keep its density and coordinates stable: camera, annotation,
 * sleeve and floor-note regressions must still cover existing flat saved machines as examples evolve.
 * The new three-stage GPU experience has a separate end-to-end workflow.
 */
export function legacyFlatGpuProject(): Project {
  const part = (id: string, kind: string, x: number, y: number, props: Part["props"] = {}, label?: string): Part => ({ id, kind, x, y, rot: 0, props, ...(label ? { label } : {}) });
  const wires: Project["circuits"][string]["wires"] = [];
  const wire = (from: string, fp: string, to: string, tp: string) => wires.push({ id: `legacy_${from}_${fp}_${to}_${tp}`, from: { part: from, pin: fp }, to: { part: to, pin: tp } });
  for (let bit = 0; bit < 4; bit++) {
    wire("address", `b${bit}`, "x", `b${bit}`);
    wire("address", `b${bit + 4}`, "y", `b${bit}`);
  }
  for (let bit = 0; bit < 3; bit++) wire("channels", `b${bit + 1}`, "rgb", `b${bit}`);
  wire("clock", "o", "counter", "clk");
  wire("counter", "q", "address", "i");
  wire("x", "o", "shader", "i0");
  wire("y", "o", "shader", "i1");
  wire("shader", "o", "channels", "i");
  wire("rgb", "o", "display", "c");
  wire("x", "o", "display", "x");
  wire("y", "o", "display", "y");
  wire("clock", "o", "display", "clk");
  return {
    id: "legacy-flat-gpu", name: "Legacy flat GPU", main: "legacy_main", updatedAt: 1,
    circuits: { legacy_main: { id: "legacy_main", name: "Main", parts: [
      part("clock", "clock", 0, 8, {}, "clk"),
      part("counter", "counter", 6, 6, { bits: 8 }, "raster"),
      part("address", "split", 13, 7, { bits: 8 }),
      part("x", "merge", 20, 5, { bits: 4 }, "X"),
      part("y", "merge", 24, 8, { bits: 4 }, "Y"),
      part("shader", "xor", 29, 10, { bits: 4 }, "shader"),
      part("channels", "split", 36, 11, { bits: 4 }),
      part("rgb", "merge", 40, 11, { bits: 3 }, "RGB"),
      part("display", "screen", 45, 4, { res: 4, color: "rgb" }),
    ], wires, notes: [
      { id: "scan-note", x: 0, y: 2, text: "1 · Scan positions", color: "#fde68a" },
      { id: "compute-note", x: 27, y: 6, text: "2 · Compute colour", color: "#fde68a" },
      { id: "store-note", x: 46, y: 1, text: "3 · Store pixels", color: "#fde68a" },
      { id: "try-note", x: 28, y: 18, text: "Try AND instead of XOR.", color: "#fde68a" },
    ] } },
  };
}

/** Use the supported file workflow; do not inject editor state or bypass document repair. */
export async function openLegacyFlatGpu(page: Page) {
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "legacy-flat-gpu.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(legacyFlatGpuProject())) });
  await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue("Legacy flat GPU");
}
