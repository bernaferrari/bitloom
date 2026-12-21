import { usePartPreview } from "../canvas/partPreview";
import type { Circuit, Part, Project } from "../model/types";
import { editor, enterChip, openCircuit } from "../state/editor";
import { useStore } from "../state/store";
import { ChipMark } from "./ChipLibrary";
import { I } from "./icons";

export function findChips(project: Project, needle: string) {
  const matches: { name: string; chip: Circuit; path: Part[]; context: string }[] = [];
  let remaining = 500;
  function visit(circuit: Circuit, path: Part[], parents: string[]) {
    if (remaining-- <= 0 || parents.includes(circuit.id)) return;
    for (const part of circuit.parts) {
      if (part.kind !== "chip" || remaining <= 0) continue;
      const chip = project.circuits[String(part.props.circuit)];
      if (!chip) continue;
      const name = part.label || chip.name;
      const context = path
        .map((p) => p.label || project.circuits[String(p.props.circuit)]!.name)
        .join(" / ");
      if ((name + " " + chip.name).toLowerCase().includes(needle))
        matches.push({ name, chip, path: [...path, part], context });
      visit(chip, [...path, part], [...parents, circuit.id]);
    }
  }
  if (needle) visit(project.circuits[project.main]!, [], []);
  return matches;
}

export function visitChipPath(target: Part[]) {
  const { project, trail, instanceTrail, active } = editor.get();
  let shared = 0;
  while (shared < target.length && target[shared]!.id === instanceTrail[shared]) shared++;
  const parent = shared === 0 ? project.main : (trail[shared] ?? active);
  editor.set({ selection: [], placing: null, running: false, slowmo: false });
  if (active !== parent) openCircuit(parent);
  for (const part of target.slice(shared)) enterChip(part.id);
}

// Follow the placed instance, including siblings backed by the same definition.
// Only the open path expands, so reuse cannot explode into a huge tree.
export function CircuitTree() {
  const project = useStore(editor, (s) => s.project);
  const path = useStore(editor, (s) => s.instanceTrail);
  const active = useStore(editor, (s) => s.active);
  const preview = usePartPreview();
  const root = project.circuits[project.main]!;
  function group(parent: Circuit, ancestors: Part[]): React.ReactNode {
    const depth = ancestors.length;
    const children = parent.parts.filter((p) => p.kind === "chip");
    if (!children.length) return null;
    return (
      <ul>
        {children.map((part) => {
          const child = project.circuits[String(part.props.circuit)];
          if (!child) return null;
          const expanded = path[depth] === part.id;
          const current = expanded && path.length === depth + 1;
          const name = part.label || child.name;
          return (
            <li key={part.id}>
              <button
                type="button"
                aria-current={current ? "page" : undefined}
                title={"Open " + name + (part.label ? " · " + child.name : "")}
                {...(active === parent.id ? preview(part) : {})}
                onClick={() => visitChipPath([...ancestors, part])}
              >
                <ChipMark chip={child} />
                <span>{name}</span>
                {child.parts.some((p) => p.kind === "chip") &&
                  (expanded ? <I.chevronDown size={13} /> : <I.chevron size={13} />)}
              </button>
              {expanded && group(child, [...ancestors, part])}
            </li>
          );
        })}
      </ul>
    );
  }
  return (
    <nav data-circuit-tree="" aria-label="Circuit hierarchy">
      <button
        type="button"
        aria-current={active === root.id ? "page" : undefined}
        onClick={() => visitChipPath([])}
      >
        <I.layers size={16} />
        <span>{root.name}</span>
      </button>
      {group(root, [])}
    </nav>
  );
}
