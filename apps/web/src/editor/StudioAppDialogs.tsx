import type { ComponentCodeLang } from "@signal-foundry/hdl";
import type { YComponent } from "@signal-foundry/collab";
import type { ImportReport } from "@signal-foundry/logisim-compat";
import type { LocaleId } from "../lib/i18n";
import { WireNameDialog } from "../components/WireNameDialog";
import { MobileCodeLauncher, MobileCodeSheet } from "./MobileCodeSheet";
import { TransferDialogs } from "./TransferDialogs";
import { AgentProposalDialog } from "./AgentProposalDialog";
export { focusAfterWireName, wireNameSavedStatus } from "./StudioAppDialogHelpers";

export type StudioWireNameEditor = Readonly<{
  wireId: string;
  initialName: string;
  returnFocus: (HTMLElement & { isConnected: boolean }) | null;
}>;

export type StudioAppDialogsProps = Readonly<{
  locale: LocaleId;
  mobileCodeOpen: boolean;
  selected: YComponent | null;
  language: ComponentCodeLang;
  code: string;
  onCloseMobileCode: () => void;
  onLanguageChange: (language: "vhdl" | "verilog" | "starlark") => void;
  onCopyCode: () => void | Promise<void>;
  onOpenMobileCode: () => void;
  wireNameEditor: StudioWireNameEditor | null;
  canvasEl: HTMLCanvasElement | null;
  onCancelWireName: () => void;
  onSaveWireName: (name: string) => void;
  vhdlOpen: boolean;
  vhdlText: string;
  importOpen: boolean;
  importReport: ImportReport | null;
  onCloseVhdl: () => void;
  onCloseImport: () => void;
  onCopiedVhdl: () => void;
  onImportFile: (file: File) => void;
  onOpenImportSupport: () => void;
  agentOpen: boolean;
  proposalStatus: "idle" | "draft" | "accepted" | "rejected";
  proposalDiff: {
    summary: string;
    added: Array<{ typeId: string; x?: number; y?: number; label?: string }>;
  } | null;
  proposalDraft: {
    components: Array<{ typeId: string; x?: number; y?: number; label?: string }>;
    wires: readonly unknown[];
  } | null;
  agentLog: readonly string[];
  onDismissAgent: () => void;
  onDraftAgent: () => void;
  onAcceptAll: () => void;
  onAcceptSelected: () => void;
  onRejectAgent: () => void;
  onOpenAgentSupport: () => void;
}>;

export function StudioAppDialogs(props: StudioAppDialogsProps) {
  return (
    <>
      <MobileCodeSheet
        open={props.mobileCodeOpen}
        locale={props.locale}
        selected={props.selected}
        language={props.language}
        code={props.code}
        onClose={props.onCloseMobileCode}
        onLanguageChange={props.onLanguageChange}
        onCopy={props.onCopyCode}
      />
      <MobileCodeLauncher
        visible={!!props.selected}
        locale={props.locale}
        onOpen={props.onOpenMobileCode}
      />
      <WireNameDialog
        open={!!props.wireNameEditor}
        locale={props.locale}
        initialName={props.wireNameEditor?.initialName ?? ""}
        onCancel={props.onCancelWireName}
        onSave={props.onSaveWireName}
      />
      <TransferDialogs
        locale={props.locale}
        vhdlOpen={props.vhdlOpen}
        vhdlText={props.vhdlText}
        importOpen={props.importOpen}
        importReport={props.importReport}
        onCloseVhdl={props.onCloseVhdl}
        onCloseImport={props.onCloseImport}
        onCopiedVhdl={props.onCopiedVhdl}
        onImportFile={props.onImportFile}
        onOpenImportSupport={props.onOpenImportSupport}
      />
      <AgentProposalDialog
        open={props.agentOpen}
        locale={props.locale}
        status={props.proposalStatus}
        diff={props.proposalDiff}
        draft={props.proposalDraft}
        log={props.agentLog}
        onDismiss={props.onDismissAgent}
        onDraft={props.onDraftAgent}
        onAcceptAll={props.onAcceptAll}
        onAcceptSelected={props.onAcceptSelected}
        onReject={props.onRejectAgent}
        onOpenSupport={props.onOpenAgentSupport}
      />
    </>
  );
}
