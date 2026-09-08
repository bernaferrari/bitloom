import type { ImportReport } from "@signal-foundry/logisim-compat";
import { externalCircuitToPlacement } from "./studioExternalImport";
import { nativeCircPlacement } from "./studioNativeCircImport";
import type { GeneratedPlacement } from "./workspace/generatedPlacement";

/** Native-coordinate files are explicitly tagged; external files use measured anchors. */
export function prepareCircImport(report: ImportReport): GeneratedPlacement {
  const project = report.project;
  if (!project || !report.ok) throw new Error("The circuit file could not be read.");
  if (project.circuits.length !== 1) {
    throw new Error("Importing files with multiple circuits is not supported yet.");
  }
  if (project.xmlAttributes["signal-foundry-geometry"] === "native-v1") {
    return nativeCircPlacement(project.circuits[0]!);
  }
  const main = project.circuits.find((circuit) => circuit.name === project.mainCircuit);
  if (!main) throw new Error("The main circuit is missing.");
  return externalCircuitToPlacement(main);
}

export function failedCircPlacement(report: ImportReport, error: unknown): ImportReport {
  return {
    ...report,
    ok: false,
    errors: [
      ...report.errors,
      error instanceof Error ? error.message : "The circuit could not be placed.",
    ],
  };
}
