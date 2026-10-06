import { PROJECT_SCHEMA_VERSION, isProductId, type Result, err, ok } from "@signal-foundry/core";
import type { ProjectDocument, ValidationIssue } from "./types";
import { validateBoard } from "./boardValidation";
import { boardProjectIssues } from "./boardProjectValidation";
import type { CircuitDocument } from "./types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPoint(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return typeof value.x === "number" && typeof value.y === "number";
}

/** Structural validation of a project document. */
export function validateProject(input: unknown): Result<ProjectDocument, ValidationIssue[]> {
  const issues: ValidationIssue[] = [];

  if (!isRecord(input)) {
    return err([{ path: "", message: "Project must be an object" }]);
  }

  if (input.schemaVersion !== PROJECT_SCHEMA_VERSION) {
    issues.push({
      path: "schemaVersion",
      message: `Expected schemaVersion ${PROJECT_SCHEMA_VERSION}, got ${String(input.schemaVersion)}`,
    });
  }

  if (typeof input.id !== "string" || !isProductId(input.id)) {
    issues.push({ path: "id", message: "Invalid project id" });
  }
  if (typeof input.name !== "string" || input.name.length === 0) {
    issues.push({ path: "name", message: "Name is required" });
  }
  if (typeof input.createdAt !== "string") {
    issues.push({ path: "createdAt", message: "createdAt must be ISO string" });
  }
  if (typeof input.updatedAt !== "string") {
    issues.push({ path: "updatedAt", message: "updatedAt must be ISO string" });
  }

  if (!Array.isArray(input.circuits)) {
    issues.push({ path: "circuits", message: "circuits must be an array" });
  } else {
    input.circuits.forEach((c, i) => {
      if (!isRecord(c)) {
        issues.push({ path: `circuits[${i}]`, message: "Circuit summary must be object" });
        return;
      }
      if (typeof c.id !== "string" || !isProductId(c.id)) {
        issues.push({ path: `circuits[${i}].id`, message: "Invalid circuit id" });
      }
      if (typeof c.name !== "string" || c.name.length === 0) {
        issues.push({ path: `circuits[${i}].name`, message: "Circuit name required" });
      }
    });
  }

  if (input.activeCircuitId !== null) {
    if (typeof input.activeCircuitId !== "string" || !isProductId(input.activeCircuitId)) {
      issues.push({ path: "activeCircuitId", message: "Invalid activeCircuitId" });
    }
  }

  if (!isRecord(input.circuitDocuments)) {
    issues.push({ path: "circuitDocuments", message: "circuitDocuments must be an object" });
  } else {
    for (const [key, doc] of Object.entries(input.circuitDocuments)) {
      if (!isProductId(key)) {
        issues.push({ path: `circuitDocuments.${key}`, message: "Key must be product id" });
      }
      if (!isRecord(doc)) {
        issues.push({ path: `circuitDocuments.${key}`, message: "Circuit doc must be object" });
        continue;
      }
      if (typeof doc.id !== "string" || doc.id !== key) {
        issues.push({
          path: `circuitDocuments.${key}.id`,
          message: "Circuit id must match map key",
        });
      }
      if (typeof doc.name !== "string") {
        issues.push({ path: `circuitDocuments.${key}.name`, message: "name required" });
      }
      if (doc.layers !== undefined) {
        const layerIds = new Set<string>();
        if (
          !Array.isArray(doc.layers) ||
          !doc.layers.length ||
          doc.layers.some((layer) => {
            if (
              !isRecord(layer) ||
              typeof layer.id !== "string" ||
              !layer.id ||
              layerIds.has(layer.id) ||
              typeof layer.name !== "string" ||
              typeof layer.visible !== "boolean" ||
              typeof layer.locked !== "boolean" ||
              (layer.color !== undefined && typeof layer.color !== "string") ||
              (layer.z !== undefined && (typeof layer.z !== "number" || !Number.isFinite(layer.z)))
            )
              return true;
            layerIds.add(layer.id);
            return false;
          }) ||
          (doc.activeLayerId !== undefined && !layerIds.has(String(doc.activeLayerId)))
        ) {
          issues.push({
            path: `circuitDocuments.${key}.layers`,
            message: "invalid circuit layers",
          });
        }
      } else if (doc.activeLayerId !== undefined) {
        issues.push({
          path: `circuitDocuments.${key}.activeLayerId`,
          message: "active layer requires circuit layers",
        });
      }
      if (!Array.isArray(doc.components)) {
        issues.push({
          path: `circuitDocuments.${key}.components`,
          message: "components must be array",
        });
      } else {
        doc.components.forEach((comp, i) => {
          if (!isRecord(comp)) {
            issues.push({
              path: `circuitDocuments.${key}.components[${i}]`,
              message: "component must be object",
            });
            return;
          }
          if (typeof comp.id !== "string" || !isProductId(comp.id)) {
            issues.push({
              path: `circuitDocuments.${key}.components[${i}].id`,
              message: "invalid component id",
            });
          }
          if (typeof comp.typeId !== "string") {
            issues.push({
              path: `circuitDocuments.${key}.components[${i}].typeId`,
              message: "typeId required",
            });
          }
          if (!isPoint(comp.position)) {
            issues.push({
              path: `circuitDocuments.${key}.components[${i}].position`,
              message: "position {x,y} required",
            });
          }
        });
      }
      if (!Array.isArray(doc.wires)) {
        issues.push({
          path: `circuitDocuments.${key}.wires`,
          message: "wires must be array",
        });
      } else {
        doc.wires.forEach((wire, i) => {
          if (!isRecord(wire)) return;
          for (const endpointKey of ["start", "end"] as const) {
            const endpoint = wire[endpointKey];
            if (endpoint === undefined) continue;
            if (
              !isRecord(endpoint) ||
              typeof endpoint.componentId !== "string" ||
              !isProductId(endpoint.componentId) ||
              typeof endpoint.pinId !== "string" ||
              endpoint.pinId.length === 0 ||
              !["source", "target", "inout"].includes(String(endpoint.role))
            ) {
              issues.push({
                path: `circuitDocuments.${key}.wires[${i}].${endpointKey}`,
                message: "endpoint must reference a component pin with a valid role",
              });
            }
          }
          if (
            wire.junctionIds !== undefined &&
            (!Array.isArray(wire.junctionIds) ||
              wire.junctionIds.some((id) => typeof id !== "string" || !isProductId(id)))
          ) {
            issues.push({
              path: `circuitDocuments.${key}.wires[${i}].junctionIds`,
              message: "junctionIds must contain product ids",
            });
          }
          if (wire.busTap !== undefined) {
            const tap = wire.busTap;
            const sourceWidth =
              isRecord(tap) && typeof tap.sourceWidth === "number" ? tap.sourceWidth : NaN;
            const offset = isRecord(tap) && typeof tap.offset === "number" ? tap.offset : NaN;
            const width = isRecord(tap) && typeof tap.width === "number" ? tap.width : NaN;
            if (
              !Number.isSafeInteger(sourceWidth) ||
              !Number.isSafeInteger(offset) ||
              !Number.isSafeInteger(width) ||
              sourceWidth <= 0 ||
              offset < 0 ||
              width <= 0 ||
              offset + width > sourceWidth
            ) {
              issues.push({
                path: `circuitDocuments.${key}.wires[${i}].busTap`,
                message: "invalid bus tap",
              });
            }
          }
        });
      }
      if (doc.junctions !== undefined) {
        if (!Array.isArray(doc.junctions)) {
          issues.push({
            path: `circuitDocuments.${key}.junctions`,
            message: "junctions must be array",
          });
        } else {
          doc.junctions.forEach((junction, i) => {
            if (
              !isRecord(junction) ||
              typeof junction.id !== "string" ||
              !isProductId(junction.id) ||
              !isPoint(junction.position) ||
              !Array.isArray(junction.wireIds) ||
              junction.wireIds.some((id) => typeof id !== "string" || !isProductId(id))
            ) {
              issues.push({
                path: `circuitDocuments.${key}.junctions[${i}]`,
                message: "invalid junction",
              });
            }
          });
        }
      }
      if (
        doc.connectivity !== undefined &&
        (!isRecord(doc.connectivity) ||
          doc.connectivity.version !== 1 ||
          !Array.isArray(doc.connectivity.legacyAmbiguousWireIds) ||
          doc.connectivity.legacyAmbiguousWireIds.some(
            (id) => typeof id !== "string" || !isProductId(id),
          ))
      ) {
        issues.push({
          path: `circuitDocuments.${key}.connectivity`,
          message: "invalid connectivity metadata",
        });
      }
    }
  }

  if (!isRecord(input.metadata)) {
    issues.push({ path: "metadata", message: "metadata must be an object" });
  } else {
    for (const [key, value] of Object.entries(input.metadata)) {
      if (typeof value !== "string") {
        issues.push({ path: `metadata.${key}`, message: "metadata values must be strings" });
      }
    }
  }

  if (issues.length > 0) {
    return err(issues);
  }

  if (input.boards !== undefined) {
    if (!Array.isArray(input.boards)) {
      issues.push({ path: "boards", message: "boards must be an array" });
    } else {
      const boardIds = new Set<string>();
      input.boards.forEach((board, index) => {
        const result = validateBoard(board);
        if (!result.ok) {
          issues.push(...result.error.map((issue) => ({ ...issue, path: `boards[${index}].${issue.path}` })));
          return;
        }
        if (boardIds.has(result.value.id)) issues.push({ path: `boards[${index}].id`, message: "Duplicate board id" });
        boardIds.add(result.value.id);
        issues.push(...boardProjectIssues(result.value, input.circuitDocuments as Readonly<Record<string, CircuitDocument>>)
          .map((issue) => ({ ...issue, path: `boards[${index}].${issue.path}` })));
      });
    }
  }
  if (issues.length) return err(issues);

  // activeCircuitId must reference a known circuit when set
  const circuits = input.circuits as { id: string }[];
  const active = input.activeCircuitId as string | null;
  if (active !== null && !circuits.some((c) => c.id === active)) {
    return err([
      {
        path: "activeCircuitId",
        message: "activeCircuitId not present in circuits",
      },
    ]);
  }

  return ok(input as unknown as ProjectDocument);
}
