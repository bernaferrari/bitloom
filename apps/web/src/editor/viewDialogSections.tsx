// @ts-nocheck — View ctx fields are loosely typed at the render boundary
// (see circuitStudioViewCtx.ts); sections stay verbatim JSX moves from
// CircuitStudioView with props threaded through the existing ctx types.

import type { StudioViewActionSlices } from "./studioViewActionSlices";
import type { CircuitStudioViewCtx } from "./circuitStudioViewCtx";
import { StudioAppDialogs, focusAfterWireName, wireNameSavedStatus } from "./StudioAppDialogs";
import { type WireId } from "@signal-foundry/core";
import { t } from "../lib/i18n";

type StudioViewCtx = CircuitStudioViewCtx & StudioViewActionSlices;

/** Studio dialogs: mobile code sheet, wire naming, VHDL/import support, agent proposals. */
export function StudioDialogsSection(props: {
  ctx: Pick<
    StudioViewCtx,
    | "acceptProposal"
    | "agentLog"
    | "agentOpen"
    | "canvasEl"
    | "codeLang"
    | "dispatchDocumentCommand"
    | "importExport"
    | "importOpen"
    | "importReport"
    | "localeId"
    | "missionAssist"
    | "mobileCodeOpen"
    | "openSettingsSupport"
    | "proposalDiff"
    | "proposalDraft"
    | "proposalStatus"
    | "refresh"
    | "rejectProposal"
    | "runAgentBuilder"
    | "selectedComponentCode"
    | "selectedOne"
    | "setAgentOpen"
    | "setCodeLang"
    | "setImportOpen"
    | "setInspectorTab"
    | "setMobileCodeOpen"
    | "setStatus"
    | "setVhdlOpen"
    | "setWireNameEditor"
    | "vhdlOpen"
    | "vhdlText"
    | "wireNameEditor"
  >;
}) {
  const {
    acceptProposal,
    agentLog,
    agentOpen,
    canvasEl,
    codeLang,
    dispatchDocumentCommand,
    importExport,
    importOpen,
    importReport,
    localeId,
    missionAssist,
    mobileCodeOpen,
    openSettingsSupport,
    proposalDiff,
    proposalDraft,
    proposalStatus,
    refresh,
    rejectProposal,
    runAgentBuilder,
    selectedComponentCode,
    selectedOne,
    setAgentOpen,
    setCodeLang,
    setImportOpen,
    setInspectorTab,
    setMobileCodeOpen,
    setStatus,
    setVhdlOpen,
    setWireNameEditor,
    vhdlOpen,
    vhdlText,
    wireNameEditor,
  } = props.ctx;
  const { onImportFile } = importExport;
  return (
    <StudioAppDialogs
      locale={localeId()}
      mobileCodeOpen={mobileCodeOpen()}
      selected={selectedOne()}
      language={codeLang()}
      code={selectedComponentCode()}
      onCloseMobileCode={() => setMobileCodeOpen(false)}
      onLanguageChange={setCodeLang}
      onCopyCode={async () => {
        await navigator.clipboard.writeText(selectedComponentCode());
        setStatus(t("status.componentCodeCopied", localeId()));
      }}
      onOpenMobileCode={() => {
        setInspectorTab("code");
        setMobileCodeOpen(true);
      }}
      wireNameEditor={wireNameEditor()}
      canvasEl={canvasEl}
      onCancelWireName={() => {
        const returnFocus = wireNameEditor()?.returnFocus;
        setWireNameEditor(null);
        focusAfterWireName(returnFocus, canvasEl);
      }}
      onSaveWireName={(name) => {
        const editor = wireNameEditor();
        if (!editor) return;
        dispatchDocumentCommand({
          type: "wire.update",
          id: editor.wireId as WireId,
          fields: { label: name },
        });
        setWireNameEditor(null);
        setStatus(wireNameSavedStatus(name, localeId()));
        refresh();
        focusAfterWireName(editor.returnFocus, canvasEl);
      }}
      vhdlOpen={vhdlOpen()}
      vhdlText={vhdlText()}
      importOpen={importOpen()}
      importReport={importReport()}
      onCloseVhdl={() => setVhdlOpen(false)}
      onCloseImport={() => setImportOpen(false)}
      onCopiedVhdl={() => setStatus(t("status.copied", localeId()))}
      onImportFile={onImportFile}
      onOpenImportSupport={() => openSettingsSupport("logisim")}
      agentOpen={agentOpen() && missionAssist().aiEnabled}
      proposalStatus={proposalStatus()}
      proposalDiff={proposalDiff()}
      proposalDraft={proposalDraft()}
      agentLog={agentLog()}
      onDismissAgent={() => setAgentOpen(false)}
      onDraftAgent={runAgentBuilder}
      onAcceptAll={() => acceptProposal(false)}
      onAcceptSelected={() => acceptProposal(true)}
      onRejectAgent={rejectProposal}
      onOpenAgentSupport={() => openSettingsSupport("ai")}
    />
  );
}
