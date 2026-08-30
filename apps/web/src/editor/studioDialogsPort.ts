import type { Accessor, Setter } from "solid-js";
import type { YComponent } from "@signal-foundry/collab";
import type { AssistLevel } from "../lib/scaffoldAssist";
import type { DesignRailTab } from "./designRailModel";
import type { EditorCommand } from "./document/commands";
import type { StudioAppDialogsProps, StudioWireNameEditor } from "./StudioAppDialogs";
import type { createStudioImportExportActions } from "./studioImportExportActions";

type DialogDocumentCommand = Extract<
  EditorCommand,
  { type: "wire.update" } | { type: "junction.add" }
>;

/**
 * Typed seam between the editor session and its dialog module.
 *
 * The session owns signals and document commands; dialogs only receive the
 * values and actions they can render. This keeps dialog implementation details
 * out of the central editor interface while making the complete wiring compiler-checked.
 */
export type StudioDialogsPort = {
  acceptProposal: (onlySelected: boolean) => unknown;
  agentLog: Accessor<StudioAppDialogsProps["agentLog"]>;
  agentOpen: Accessor<boolean>;
  canvasEl: HTMLCanvasElement | undefined;
  codeLang: Accessor<StudioAppDialogsProps["language"]>;
  dispatchDocumentCommand: {
    (command: Extract<DialogDocumentCommand, { type: "wire.update" }>): unknown;
    (command: Extract<DialogDocumentCommand, { type: "junction.add" }>): unknown;
  };
  importExport: Pick<ReturnType<typeof createStudioImportExportActions>, "onImportFile">;
  importOpen: Accessor<boolean>;
  importReport: Accessor<StudioAppDialogsProps["importReport"]>;
  localeId: Accessor<StudioAppDialogsProps["locale"]>;
  missionAssist: Accessor<AssistLevel>;
  mobileCodeOpen: Accessor<boolean>;
  openSettingsSupport: (topic?: string) => void;
  proposalDiff: Accessor<StudioAppDialogsProps["proposalDiff"]>;
  proposalDraft: Accessor<StudioAppDialogsProps["proposalDraft"]>;
  proposalStatus: Accessor<StudioAppDialogsProps["proposalStatus"]>;
  refresh: () => void;
  rejectProposal: () => unknown;
  runAgentBuilder: () => void;
  selectedComponentCode: Accessor<string>;
  selectedOne: Accessor<YComponent | null>;
  setAgentOpen: Setter<boolean>;
  setCodeLang: Setter<StudioAppDialogsProps["language"]>;
  setImportOpen: Setter<boolean>;
  setInspectorTab: Setter<DesignRailTab>;
  setMobileCodeOpen: Setter<boolean>;
  setStatus: Setter<string>;
  setVhdlOpen: Setter<boolean>;
  setWireNameEditor: Setter<StudioWireNameEditor | null>;
  vhdlOpen: Accessor<boolean>;
  vhdlText: Accessor<string>;
  wireNameEditor: Accessor<StudioWireNameEditor | null>;
};
