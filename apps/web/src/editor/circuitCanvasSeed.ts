import {
  dispatchEditorCommand,
  dispatchUndoableEditorCommand,
  type EditorCommandHistory,
  type EditorCommandPorts,
} from "./document/commands";
import { demoSeedSpec, shouldSeedDemo } from "./circuitCanvasModel";
import { generatedPlacementCommand } from "./workspace/generatedPlacement";

/** Empty-canvas demo board as one undoable document batch. */
export function demoCanvasSeedCommand() {
  const seed = demoSeedSpec();
  return generatedPlacementCommand({
    components: seed.components.map((component) => ({
      typeId: component.typeId,
      x: component.pos.x,
      y: component.pos.y,
      ...(component.props?.label ? { label: component.props.label } : {}),
    })),
    wires: seed.wires.map((points) => ({ points })),
  });
}

export function applyDemoCanvasSeed(opts: {
  loaded: boolean;
  componentCount: number;
  ports: EditorCommandPorts;
  history?: EditorCommandHistory;
}): boolean {
  if (!shouldSeedDemo(opts.loaded, opts.componentCount)) return false;
  const command = demoCanvasSeedCommand();
  if (opts.history) dispatchUndoableEditorCommand(command, opts.ports, opts.history);
  else dispatchEditorCommand(command, opts.ports);
  return true;
}
