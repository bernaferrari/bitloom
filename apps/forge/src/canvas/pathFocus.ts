import { useMemo, useSyncExternalStore } from "react";
import { outputGuide } from "../game/outputPaths";
import { mipsPaths } from "../game/mipsPaths";
import { isPipelineCpu } from "../game/pipelineCpu";
import { pipelinePaths } from "../game/pipelineSignals";
import { isMips } from "../game/mips";
import { editor, engine, enterChip } from "../state/editor";
import { createStore, useStore } from "../state/store";
import { signalView } from "../state/signalView";

// Keep the selected port when drilling through the register file. A chip
// without that path (e.g. Read ports during a write) uses its own default.
const choice = createStore<{ sheet?: string; id?: string }>({});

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

export function usePathFocus() {
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const trail = useStore(editor, (s) => s.instanceTrail);
  const family = ["bank", "slice", "reads", "access"].includes(active) ? "bank" : active;
  const sheet = JSON.stringify([project.id, family]);
  const override = useStore(choice, (s) => (s.sheet === sheet ? s.id : undefined));
  const editing = useStore(
    editor,
    (s) =>
      s.view !== "2d" ||
      s.tool === "wire" ||
      !!s.placing ||
      !!s.selection.length ||
      s.showCritical ||
      s.timingView,
  );
  const explaining = useStore(signalView, (s) => s.enabled);
  const version = useSyncExternalStore(engine.subscribe, engine.getVersion);
  const guide = useMemo(() => {
    if (editing || explaining || project.workshop) return null;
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
  }, [active, project, version, editing, explaining, trail, override]);
  const path =
    override === "all"
      ? undefined
      : (guide?.paths.find((p) => p.id === override) ??
        guide?.paths.find((p) => p.id === guide.preferred));
  return { guide, path, choose: (id: string) => choice.set({ sheet, id }) };
}
