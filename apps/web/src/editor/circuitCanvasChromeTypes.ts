import type { NamedVersion } from "@signal-foundry/collab";
import type { LocaleId } from "../lib/i18n";
import type { EditorTool } from "./tools";

export type CircuitCanvasChromeProps = {
  localeId: LocaleId;
  tool: EditorTool;
  placeType: string;
  canUndo: boolean;
  canRedo: boolean;
  status: string;
  simNote: string;
  partCount: number;
  wireCount: number;
  peerCount: number;
  palette: readonly { typeId: string; name: string }[];
  versions: readonly NamedVersion[];
  onTool: (tool: EditorTool) => void;
  onUndo: () => void;
  onRedo: () => void;
  onRunSim: () => void;
  onSaveVersion: () => void;
  onExportGit: () => void;
  onPickPalette: (typeId: string, name: string) => void;
};
