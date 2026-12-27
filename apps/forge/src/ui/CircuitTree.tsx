import { useLabText } from "./labText";
import {instanceLabel} from "../model/vectorLanes";
import { usePartPreview } from "../canvas/partPreview";
import type { Circuit, Part } from "../model/types";
import { editor, enterChip, openCircuit } from "../state/editor";
import { useStore } from "../state/store";
import { ChipMark } from "./ChipLibrary";
import { I } from "./icons";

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
  const { say } = useLabText();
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
          const name = (project.main==="computer" && instanceLabel([...ancestors.map(a=>a.id),part.id])) || part.label || (child.id==="instructionBuffer" && /^fetchBuffer[1-3]$/.test(part.id) ? "Buffer "+part.id.slice(-1) : child.name);
          return (
            <li key={part.id}>
              <button
                type="button"
                aria-current={current ? "page" : undefined}
                title={say("Open {name}{n}", { name, n: (part.label ? " · " + child.name : "") })}
                {...(active === parent.id ? preview(part) : {})}
                onClick={() => visitChipPath([...ancestors, part])}
              >
                <ChipMark chip={child} />
                <span>{name}</span>
                {child.parts.some((p) => p.kind === "chip") && (expanded ? <I.chevronDown size={13} /> : <I.chevron size={13} />)}
              </button>
              {expanded && group(child, [...ancestors, part])}
            </li>
          );
        })}
      </ul>
    );
  }
  return (
    <nav data-circuit-tree="" aria-label={say("Circuit hierarchy")}>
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
