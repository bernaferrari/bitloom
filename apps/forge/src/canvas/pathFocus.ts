import { machineKind } from "../game/machineWorkbench";
import { machinePaths } from "../game/machinePaths";
import { referenceWire, replaceInput } from "../game/mipsWorkbench";
import { buildScene } from "./scene";
import { useMemo, useSyncExternalStore } from "react";
import { outputGuide } from "../game/outputPaths";
import { mipsPaths } from "../game/mipsPaths";
import { isPipelineCpu } from "../game/pipelineCpu";
import { pipelinePaths } from "../game/pipelineSignals";
import { isMipsDatapath } from "../game/mipsDatapath";
import { datapathPaths } from "../game/datapathPaths";
import { isMips } from "../game/mips";
import { editor, engine, enterChip } from "../state/editor";
import { createStore, useStore } from "../state/store";
import { setSignalDetail, signalView } from "../state/signalView";

// Keep the selected port when drilling through the register file. A chip
// without that path (e.g. Read ports during a write) uses its own default.
const choice = createStore<{ sheet?: string; id?: string }>({});

export function showDatapath(id: string) {
  const { project, active } = editor.get();
  if (active !== project.main || (!isMipsDatapath(project) && !machineKind(project))) return;
  if (signalView.get().enabled) setSignalDetail("hidden");
  editor.set({
    running: false,
    slowmo: false,
    selection: [],
    tool: "select",
    placing: null,
    showCritical: false,
    timingView: false,
  });
  choice.set({ sheet: JSON.stringify([project.id, active]), id });
}

export function followingPath(id: string) {
  const { project, active } = editor.get();
  const current = choice.get();
  return current.id === id && current.sheet === JSON.stringify([project.id, active]);
}

export function useDatapathChoice() {
  const sheet = useStore(editor, (s) => JSON.stringify([s.project.id, s.active]));
  return useStore(choice, (s) => (s.sheet === sheet ? (s.id ?? "instruction") : "instruction"));
}

// Choose a port before entering a reused definition, so the first render
// follows this operand even if a different port was examined previously.
export function followRegister(port: "A" | "B" | "write", register: number) {
  const { project, active } = editor.get();
  if (active !== project.main || !isMips(project)) return;
  editor.set({ running: false, slowmo: false });
  choice.set({ sheet: JSON.stringify([project.id, "bank"]), id: port });
  enterChip("bank");
  const group = "file" + (register >>> 3);
  if (project.circuits.bank?.parts.some((p) => p.id === group && p.props.circuit === "slice"))
    enterChip(group);
}

const idle = () => () => {};
const zero = () => 0;
export function usePathFocus(spatial = false, enabled = true) {
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const trail = useStore(editor, (s) => s.instanceTrail);
  const family = ["bank", "slice", "reads", "access"].includes(active) ? "bank" : active;
  const sheet = JSON.stringify([project.id, family]);
  const override = useStore(choice, (s) => (s.sheet === sheet ? s.id : undefined));
  const editing = useStore(
    editor,
    (s) =>
      (!spatial && s.view !== "2d") ||
      s.tool === "wire" ||
      !!s.placing ||
      !!s.selection.length ||
      s.showCritical ||
      s.timingView,
  );
  const explaining = useStore(signalView, (s) => s.enabled);
  const version = useSyncExternalStore(
    enabled ? engine.subscribe : idle,
    enabled ? engine.getVersion : zero,
  );
  const guide = useMemo(() => {
    if (!enabled || editing || explaining || project.workshop) return null;
    if (active === project.main && isMipsDatapath(project))
      return datapathPaths(project.circuits[active]!, engine, override);
    if (
      active === project.main &&
      override &&
      /^(input|task)\//.test(override) &&
      machineKind(project)
    )
      return machinePaths(project, engine, override);
    if (spatial) return null;
    if (isPipelineCpu(project)) {
      if (active === project.main) return pipelinePaths(project, engine);
    } else if (!isMips(project)) {
      const sheet = project.circuits[active]!;
      if (project.levelId || sheet.wires.length < (sheet.isChip ? 12 : 32)) return null;
      return outputGuide(sheet, engine, override);
    }
    const sheet = project.circuits[active]!;
    const paths = mipsPaths(sheet, engine);
    return paths.paths.length ? paths : outputGuide(sheet, engine, override);
  }, [active, project, version, editing, explaining, trail, override, spatial, enabled]);
  const path =
    override === "all"
      ? undefined
      : (guide?.paths.find((p) => p.id === override) ??
        guide?.paths.find((p) => p.id === guide.preferred));
  // Both renderers and their pickers see the same subset. Only the full
  // document is compiled, saved or edited. Keep geometry stable across ticks.
  const projection = path?.readings ? JSON.stringify([[...path.parts], [...path.wires]]) : null;
  const visible = useMemo(() => {
    if (!projection) return null;
    const [parts, wires] = JSON.parse(projection) as [string[], string[]];
    const board = project.circuits[active]!;
    const circuit = {
      ...board,
      parts: board.parts.filter((p) => parts.includes(p.id)),
      wires: board.wires.filter((w) => wires.includes(w.id)),
      notes: [],
    };
    return { ...project, circuits: { ...project.circuits, [active]: circuit } };
  }, [project, active, projection]);
  // Preview the route that Restore would produce without compiling it,
  // admitting it into hit testing or adding it to the undo history.
  const missing = path?.id.startsWith("input/") && !path.wires.size ? path.id.slice(6) : null;
  const repair = useMemo(() => {
    if (!missing || !visible) return;
    const expected = referenceWire(missing, project);
    if (!expected) return;
    const restored = replaceInput(project, expected.to, expected.from, "preview");
    if (restored === project.circuits[active]) return;
    const board = { ...visible.circuits[active]!, wires: [restored.wires.at(-1)!] };
    return buildScene(board, visible).wires[0]?.pts;
  }, [missing, visible, active, project]);
  return { guide, path, visible, repair, choose: (id: string) => choice.set({ sheet, id }) };
}
