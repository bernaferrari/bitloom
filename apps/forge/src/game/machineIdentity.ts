import type { Project } from "../model/types";

// Recognize a restored machine without loading its example builder.
export const stageIds = ["ifetch", "decode", "alu", "memory", "commit"] as const;
export const isPipelineCpu = (p: Project) =>
  stageIds.every(
    (id) =>
      p.circuits[id] &&
      p.circuits[p.main]?.parts.some(
        (part) => part.kind === "chip" && part.id === id && part.props.circuit === id,
      ),
  );

export function isMipsDatapath(project: Project) {
  const parts = project.circuits[project.main]?.parts;
  return (
    parts?.some((p) => p.id === "bank" && p.props.circuit === "bank") &&
    parts.some((p) => p.id === "pc" && p.kind === "reg") &&
    parts.some((p) => p.id === "program" && p.kind === "rom")
  );
}

export const isStarCatch = (p: Project) =>
  p.main === "computer" && !!p.circuits.interrupt && !!p.circuits.keyboard;
