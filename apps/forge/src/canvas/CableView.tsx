import { useLabText } from "../ui/labText";
import { useMemo, type Ref } from "react";
import { createStore, useStore } from "../state/store";
import { editor, requestFit } from "../state/editor";
import { showDatapath } from "./pathFocus";
import { signalView } from "../state/signalView";

import { referenceBoard } from "../game/machineWorkbench";
import type { Project, Vec } from "../model/types";
import { buildScene } from "./scene";
import { cablePlan, hasNamedPorts, type Cable } from "./cablePlan";
import "./cableView.css";

const empty = new Set<string>();
const view = createStore<{ project?: string; open: ReadonlySet<string>; all: boolean }>({
  open: empty,
  all: false,
});
export function useCableControls(p: Project, id = p.main) {
  const sheet = JSON.stringify([p.id, id]);
  const open = useStore(view, (s) => (s.project === sheet ? s.open : empty));
  const all = useStore(view, (s) => s.project === sheet && s.all);
  return {
    open,
    all,
    toggle(key?: string) {
      if (!key) {
        view.set({ project: sheet, open: empty, all: !open.size && !all });
        return;
      }
      const next = new Set(open);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      view.set({ project: sheet, open: next, all: false });
    },
  };
}

// Only the drawing and hit targets change. The simulator, inspector and
// saved document always have the independent wires and their original IDs.
export function useCableView(p: Project, id: string, enabled: boolean) {
  const { open, all, toggle } = useCableControls(p, id);
  const editing = useStore(
    editor,
    (s) =>
      s.tool === "wire" || !!s.placing || !!s.selection.length || s.showCritical || s.timingView,
  );
  const values = useStore(signalView, (s) => s.enabled);
  const eligible = enabled && !editing && !values && !all && !p.levelId && !p.workshop;
  const groups = useMemo(() => {
    if (!eligible) return [];
    const stock = id === p.main && id === "computer" ? referenceBoard(p) : undefined;
    if (!stock && !hasNamedPorts(p, id)) return [];
    return cablePlan(buildScene(p.circuits[id]!, p), stock);
  }, [eligible, p, id]);
  const projection = useMemo(() => {
    const closed = groups.filter((c) => !open.has(c.key));
    const hidden = new Set(closed.flatMap((c) => c.wires));
    const pins = new Set<string>();
    for (const w of hidden) for (const ref of [w.from, w.to]) pins.add(ref.part + ":" + ref.pin);
    if (!hidden.size) return { project: p, closed, pins };
    const sheet = p.circuits[id]!;
    const circuit = { ...sheet, wires: sheet.wires.filter((w) => !hidden.has(w)) };
    return { project: { ...p, circuits: { ...p.circuits, [id]: circuit } }, closed, pins };
  }, [p, id, groups, open]);
  return { ...projection, groups, open, toggle };
}
type CableView = ReturnType<typeof useCableView>;
export function CableControls({ view, layer }: { view: CableView; layer: Ref<HTMLDivElement> }) {
  const { say } = useLabText();
  if (!view.groups.length) return null;
  return (
    <div data-cable-layer="" ref={layer}>
      {view.groups.map((c) => {
        const clock = c.kind === "clock";
        const open = !clock && view.open.has(c.key);
        const action = clock
          ? "Trace both clocks from " + c.name
          : (open ? "Bundle " : "Expand ") + c.name + " · " + c.wires.length + " wires";
        return (
          <button
            type="button"
            key={c.key}
            data-cable={clock ? undefined : c.name}
            data-clock-link={clock ? c.name : undefined}
            aria-label={action}
            aria-expanded={clock ? undefined : open}
            title={action}
            onClick={() => {
              if (!clock) return view.toggle(c.key);
              showDatapath("task/clocks");
              if (editor.get().view === "2d") requestFit();
            }}
          >
            {!open && c.reverse && <i data-reverse="" />}
            <span>{open ? say("Bundle") : c.name}</span>
            {!open && c.forward && <i />}
          </button>
        );
      })}
    </div>
  );
}

// Leave the caption upright when orbiting. The transparent button follows
// the actual cable, so the complete run is a target for a mouse or finger.
export function placeCables(
  layer: HTMLDivElement,
  groups: readonly Cable[],
  project: (p: Vec) => Vec,
) {
  const occupied: { x: number; y: number; width: number }[] = [];
  for (const [i, c] of groups.entries()) {
    const button = layer.children[i] as HTMLButtonElement | undefined;
    if (!button) continue;
    const open = button.getAttribute("aria-expanded") === "true";
    const a = project(c.start),
      b = project(c.end);
    const dx = b.x - a.x,
      dy = b.y - a.y,
      length = Math.hypot(dx, dy);
    const vertical = Math.abs(dy) > Math.abs(dx);
    const angle = Math.atan2(dy, dx);
    let x = (a.x + b.x) / 2,
      y = (a.y + b.y) / 2;
    if (open) {
      // On a narrow board, put the two horizontal controls outside the rows.
      const above = length < 110 && groups.some((g) => g.start.y > c.start.y);
      const side =
        c.start.x === c.end.x
          ? { x: -c.halfSpan, y: 0 }
          : { x: 0, y: above ? -c.halfSpan : c.halfSpan };
      const edge = project({ x: c.start.x + side.x, y: c.start.y + side.y });
      const ex = edge.x - a.x,
        ey = edge.y - a.y;
      const extent = Math.max(Math.hypot(ex, ey), 0.01);
      x += ex * (1 + (vertical ? 35 : 19) / extent);
      y += ey * (1 + (vertical ? 35 : 19) / extent);
    }
    const shift = 14 + Math.min(48, c.name.length * 3.5);
    const label = {
      x: x + (!open && vertical ? shift : 0),
      y: y - (!open && !vertical ? 17 : 0),
      width: open ? 29 : c.name.length * 3.5,
    };
    button.hidden = length < 38 || !Number.isFinite(length);
    if (button.hidden) continue;
    occupied.push(label);
    button.style.setProperty("--caption-limit", Math.max(40, vertical ? 104 : length - 12) + "px");
    button.style.width = (open ? 58 : Math.max(30, length - 14)) + "px";
    button.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${open ? 0 : angle}rad)`;
    button.style.setProperty("--caption-rotation", -angle + "rad");
    button.style.setProperty("--caption-offset", vertical ? shift + "px,0" : "0,-17px");
  }
  return occupied;
}

export function CableRuns({
  closed,
  scale,
  zoom,
}: {
  closed: readonly Cable[];
  scale: number;
  zoom: number;
}) {
  if (!closed.length) return null;
  const width = Math.max(8 / zoom, scale);
  const socket = width * 0.85;
  return (
    <g pointerEvents="none" data-bundles="">
      {closed.map((c) => {
        const length = scale * Math.hypot(c.end.x - c.start.x, c.end.y - c.start.y);
        const turn = c.start.x === c.end.x ? 90 : 0;
        return (
          <g
            key={c.key}
            transform={`translate(${c.start.x * scale} ${c.start.y * scale}) rotate(${turn})`}
          >
            <rect width={length} y={-width / 2} height={width} fill="var(--sig-bus)" />
            {[0, length - socket].map((x) => (
              <rect
                key={x}
                x={x}
                y={-width * 0.79}
                width={socket}
                height={width * 1.58}
                rx={width * 0.14}
                fill="var(--text-2)"
              />
            ))}
          </g>
        );
      })}
    </g>
  );
}
