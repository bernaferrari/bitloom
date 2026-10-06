import { Show } from "solid-js";
import { markCmosForgeOpened } from "../lib/studioSession";
import { markCoreLabPass } from "../lib/coreLabGate";
import { isFocusInspectorTab } from "../lib/focusMode";
import { saveIsaFamily } from "../lib/isaLab";
import { exampleHalfAdderProgram, exampleInverterProgram } from "@signal-foundry/hdl";
import { StudioRightRail } from "./StudioRightRail";
import { StudioDesignRailSurface } from "./StudioDesignRailSurface";
import { CircuitAssessmentPanel } from "./CircuitAssessmentPanel";
import { createStudioDesignRailOwner } from "./studioDesignRailOwner";
import { buildStudioDesignRailSurface } from "./designRailStudioProps";
import { readCollaborationIdentity } from "./designRailSurfaceModel";
import { packedBusInputDrives } from "./inspectorPropertiesModel";
import { StudioMissionPanelSection } from "./StudioMissionPanelSection";
import type { StudioDesignRailPort } from "./studioPanelPorts";
import { workspacePolicyFromMetadata } from "../lib/experience";

/** Design inspector, assessment, collaboration, and export tools in the right rail. */
export function StudioDesignRailSection(props: { ctx: StudioDesignRailPort }) {
  const {
    activeMission,
    askWhy,
    askWhyOnFail,
    binding,
    buildNetlist,
    circImportReport,
    codeLang,
    collaborationController,
    collaborationState,
    components,
    copyRemixJson,
    desktopSaveCircuit,
    desktopOpenCircuit,
    crystallizeUnlock,
    dispatchDocumentCommand,
    doResearch,
    explanation,
    exportFsmBluespec,
    exportNetlistBluespec,
    exportPng,
    exportStarlark,
    exportSvg,
    grantAchievement,
    implLevel,
    importExport,
    inputDrives,
    inspectNode,
    inspectorTab,
    isaFamily,
    lastFailTrace,
    learningAssessment,
    learningAssessmentResult,
    leftoverSelection,
    localeId,
    missionAssist,
    missionCheck,
    openSettingsSupport,
    placeAluBitNest,
    placeCodeToCircuit,
    placeCpuFactory,
    placeElaboratedNet,
    placeFsmExample,
    placeMinispecExample,
    probeRows,
    props: viewProps,
    refresh,
    repMode,
    researchProg,
    rightPanelOpen,
    runMissionCheck,
    runSim,
    runStarlarkSource,
    retryLearningAssessment,
    selectedComponentCode,
    selectedIds,
    selectedOne,
    selectionActions,
    setCodeLang,
    setCoreCpiLive,
    setImplLevel,
    setInspectorTab,
    setIsaFamily,
    setModuleStack,
    setRepMode,
    setRightPanelOpen,
    setSelectedIds,
    setSimRunning,
    setStatus,
    signalNames,
    simRunning,
    simStats,
    submitLearningAssessment,
    toggleInputDrive,
    unlockProg,
    wireCount,
  } = props.ctx;
  const {
    exportGit,
    exportCirc,
    exportVhdl,
    exportVerilog,
    importCircFile,
    scalarHdlCodeOrReport,
  } = importExport;
  const { alignSelection, distributeSelection } = leftoverSelection;
  const policy = workspacePolicyFromMetadata(viewProps.project.metadata);
  const { flipSelection, groupSelection, rotateSelection, snapSelectionToGrid, ungroupSelection } =
    selectionActions;
  return (
    <StudioRightRail open={rightPanelOpen()} locale={localeId()}>
      <>
        <StudioDesignRailSurface
          hiddenTabs={[
            ...(!policy.showCampaign ? (["mission"] as const) : []),
            ...(!policy.showCollaborationAdmin ? (["share"] as const) : []),
            ...(!policy.showHdlTools ? (["code"] as const) : []),
          ]}
          beforePanels={
            <Show
              when={learningAssessment?.() ?? null}
              keyed
              fallback={
                <Show when={policy.showCampaign}>
                  <StudioMissionPanelSection ctx={props.ctx} />
                </Show>
              }
            >
              {(assessment) => (
                <CircuitAssessmentPanel
                  locale={localeId()}
                  assessment={assessment}
                  result={learningAssessmentResult?.() ?? null}
                  onSubmit={() => submitLearningAssessment()}
                  onRetry={() => retryLearningAssessment()}
                />
              )}
            </Show>
          }
          {...buildStudioDesignRailSurface(
            createStudioDesignRailOwner({
              locale: localeId(),
              whyEnabled: missionAssist().whyEnabled,
              active: inspectorTab(),
              focusClamped: isFocusInspectorTab("mission"),
              onSelect: setInspectorTab,
              onCollapse: () => {
                setRightPanelOpen(false);
                queueMicrotask(() => props.ctx.focusCanvas?.());
              },
              openSupport: openSettingsSupport,
              setStatus,
              setInspectorTab,
              setRightPanelOpen,
              setSelectedIds,
              unlocks: unlockProg(),
              research: researchProg(),
              onCrystallize: crystallizeUnlock,
              onResearch: doResearch,
              isaFamily: isaFamily(),
              activeMissionId: activeMission()?.id ?? null,
              setIsaFamily,
              saveIsaFamily,
              placeFsm: placeFsmExample,
              exportFsmBluespec: () => exportFsmBluespec("traffic"),
              setCoreMetrics: (cpi, ipc, stalls) => setCoreCpiLive({ cpi, ipc, stalls }),
              markCoreLabPass,
              grantAchievement,
              queueMissionCheck: () => queueMicrotask(() => runMissionCheck()),
              placeCpuFactory,
              exportNetlistBluespec,
              buildNetlist,
              exportVerilogFromNetlist: (netlist) =>
                scalarHdlCodeOrReport("verilog", viewProps.circuitName || "circuit", netlist),
              copyText: (text) => {
                void navigator.clipboard?.writeText(text);
              },
              projectName: viewProps.project.name,
              circuitName: viewProps.circuitName,
              partCount: components().length,
              wireCount: wireCount(),
              importReport: circImportReport(),
              collaborationState: collaborationState(),
              identity: readCollaborationIdentity(window),
              onExportPng: exportPng,
              onExportSvg: exportSvg,
              onExportGit: exportGit,
              onExportCirc: exportCirc,
              onExportVhdl: exportVhdl,
              onExportVerilog: exportVerilog,
              onCopyRemix: copyRemixJson,
              onSaveSnapshot: desktopSaveCircuit,
              ...(collaborationController()?.canMutate()
                ? { onOpenSnapshot: desktopOpenCircuit }
                : {}),
              onImportCirc: importCircFile,
              collaboration: collaborationController() ?? null,
              selected: selectedOne(),
              selectedCount: selectedIds().length,
              components: components(),
              simRunning: simRunning(),
              probes: probeRows(),
              implementationLevel: implLevel(),
              inputDrives: inputDrives(),
              packedInputDrives: packedBusInputDrives(components()),
              hasSelection: !!selectedOne(),
              simStats: simStats(),
              explanation: explanation(),
              signalNames: signalNames(),
              hasMissionFailure: !!missionCheck()?.failOutputs?.length,
              hasLastFailure: !!lastFailTrace()?.outs?.length,
              getProbes: () => probeRows(),
              runSimulation: runSim,
              askWhyOnFail,
              askWhy,
              inspectNode,
              representationMode: repMode(),
              language: codeLang(),
              code: selectedComponentCode(),
              onRepresentationModeChange: setRepMode,
              onLanguageChange: setCodeLang,
              selectedCode: selectedComponentCode,
              exportStarlark: () => {
                void exportStarlark();
              },
              runStarlark: (example) => {
                const program =
                  example === "inverter" ? exampleInverterProgram() : exampleHalfAdderProgram();
                if (program.source) void runStarlarkSource(program.source, example);
              },
              onAlign: alignSelection,
              onDistribute: distributeSelection,
              onGroup: groupSelection,
              onUngroup: ungroupSelection,
              onRotate: rotateSelection,
              onFlip: flipSelection,
              onSnapToGrid: snapSelectionToGrid,
              binding,
              selectedIds,
              refresh,
              dispatchDocumentCommand,
              onElaboratePlace: placeElaboratedNet,
              onMinispecPlace: placeMinispecExample,
              onCodeToCircuit: placeCodeToCircuit,
              onAluBitPlace: placeAluBitNest,
              onToggleInput: toggleInputDrive,
              setSimRunning,
              setImplementationLevel: setImplLevel,
              projectId: viewProps.project.id,
              circuitId: viewProps.circuitId,
              onSelectCircuit: viewProps.onSelectCircuit,
              setModuleStack,
              markCmosOpened: markCmosForgeOpened,
            }),
          )}
          active={inspectorTab()}
        />
      </>
    </StudioRightRail>
  );
}
