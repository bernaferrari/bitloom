import { instanceLabel, lanes, lanePath } from "./vectorLanes";
import type { Circuit, Part, Project } from "./types";

export type ChipMatch = { name: string; chip: Circuit; path: Part[]; context: string };

// Limit returned rows, not the part of the project that can be searched.
// A query like "Core 32 / Execute / Forward B" narrows the path as we descend.
export function findChips(project: Project, query: string, limit = 80) {
  const matches: ChipMatch[] = [];
  const text = query.trim().toLowerCase().replace(/\s+/g, " ");
  const lane = /^lane (\d+)$/.exec(text);
  if (lane && project.main === "computer" && limit > 0) {
    const n = Number(lane[1]);
    if (n < lanes(project)) {
      const target = lanePath(lanes(project), n % 16, n >> 4);
      const path: Part[] = [];
      const names: string[] = [];
      let chip = project.circuits[project.main]!;
      for (const id of target) {
        const part: Part | undefined = chip.parts.find((t) => t.id === id && t.kind === "chip");
        if (!part || !project.circuits[String(part.props.circuit)]) return matches;
        path.push(part);
        chip = project.circuits[String(part.props.circuit)]!;
        names.push(instanceLabel(path.map((p) => p.id)) || part.label || chip.name);
      }
      return [{ path, chip, name: names.pop()!, context: names.join(" / ") }];
    }
  }
  // Keep lane suffixes such as “Core 32” and “Forward B” together.
  const terms = text.includes("/")
    ? text
        .split("/")
        .map((s) => s.trim())
        .filter(Boolean)
    : text.split(/ (?=[^ ]{2,}(?: |$))(?!\d)/).filter(Boolean);
  if (!terms.length) return matches;
  const empty = new Map<Circuit, Set<number>>();
  const path: Part[] = [];
  const names: string[] = [];
  const ancestors = new Set<Circuit>();
  function visit(circuit: Circuit, start: number) {
    if (empty.get(circuit)?.has(start) || ancestors.has(circuit)) return;
    const before = matches.length;
    ancestors.add(circuit);
    for (const part of circuit.parts) {
      if (matches.length >= limit) break;
      if (part.kind !== "chip") continue;
      const chip = project.circuits[String(part.props.circuit)];
      if (!chip || ancestors.has(chip)) continue;
      const name = part.label || chip.name;
      const searchable = (name + (part.label ? " " + chip.name : "")).toLowerCase();
      let next = start;
      let offset = 0;
      while (next < terms.length) {
        const at = searchable.indexOf(terms[next]!, offset);
        if (at < 0) break;
        offset = at + terms[next++]!.length;
      }
      path.push(part);
      if (next === terms.length) {
        matches.push({ name, chip, path: path.slice(), context: names.join(" / ") });
      }
      names.push(name);
      visit(chip, next === terms.length ? start : next);
      names.pop();
      path.pop();
    }
    ancestors.delete(circuit);
    // Thousands of placements can share a single definition. A failed
    // subtree search for the same remaining words only needs to run once.
    if (before === matches.length) {
      if (!empty.has(circuit)) empty.set(circuit, new Set());
      empty.get(circuit)!.add(start);
    }
  }
  visit(project.circuits[project.main]!, 0);
  return matches;
}
