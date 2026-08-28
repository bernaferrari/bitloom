// @ts-nocheck — View ctx fields are loosely typed at the render boundary
// (see circuitStudioViewCtx.ts); sections stay verbatim JSX moves from
// CircuitStudioView with props threaded through the existing ctx types.

import type { StudioViewActionSlices } from "./studioViewActionSlices";
import type { CircuitStudioViewCtx } from "./circuitStudioViewCtx";
import { StudioLeftRail } from "./StudioLeftRail";
import { StudioTopBar } from "./StudioTopBar";
import { toggleComponentSelection, nextCircuitName } from "./studioDocumentDatasets";
import {
  circuitCreatedStatus,
  circuitSelectedStatus,
  confirmAndReset,
  createStudioTopBarCommandHandler,
  createStudioTopBarSettings,
  languageStatus,
  muteStatus,
  persistStudioFlag,
} from "./studioTopBarModel";
import { addLayer } from "@signal-foundry/collab";
import { addCircuitToProject } from "../lib/projectStore";
import { navigateModuleStack } from "../lib/modulePath";
import { t, setLocale } from "../lib/i18n";
import { resetLocalProgress } from "../lib/softlockRecovery";
import { resetCoreLabPass } from "../lib/coreLabGate";
import { persistReduceMotion } from "../lib/reduceMotion";
import { persistDeckMode } from "../lib/deckDetect";
import { persistUiScale } from "../lib/uiScale";

type StudioViewCtx = CircuitStudioViewCtx & StudioViewActionSlices;

/** Left rail: asset palette, layers/object tree, and version history panels. */
export function StudioLeftRailSection(props: {
  ctx: Pick<
    StudioViewCtx,
    | "activeLayerId"
    | "activeMission"
    | "achievements"
    | "assetQuery"
    | "binding"
    | "choosePlaceType"
    | "circuitLayers"
    | "compareVersionId"
    | "components"
    | "fitSelection"
    | "flatPalette"
    | "ghostOtherLayers"
    | "iconOnlyAssets"
    | "leftPanel"
    | "leftPanelOpen"
    | "libCollapsed"
    | "localeId"
    | "moduleStack"
    | "nodeByCompPin"
    | "openSettingsSupport"
    | "ownershipFrontierSnap"
    | "ownershipState"
    | "paletteFocus"
    | "paletteGroups"
    | "placeCpuFactory"
    | "placePocketModule"
    | "placeType"
    | "projectLive"
    | "refresh"
    | "selectLayer"
    | "selectedIds"
    | "selectedWireIds"
    | "setAssetQuery"
    | "setCompareVersionId"
    | "setGhostOtherLayers"
    | "setInspectorTab"
    | "setLayers"
    | "setLibCollapsed"
    | "setLeftPanel"
    | "setPaletteFocus"
    | "setRightPanelOpen"
    | "setSelectedIds"
    | "setSelectedWireIds"
    | "setTool"
    | "setVersionDiff"
    | "setVersionName"
    | "simValues"
    | "syncLayersFromDoc"
    | "tool"
    | "treeFocusRequest"
    | "versionActions"
    | "versionDiff"
    | "versionName"
    | "versions"
    | "wires"
  >;
}) {
  const {
    activeLayerId,
    activeMission,
    achievements,
    assetQuery,
    binding,
    choosePlaceType,
    circuitLayers,
    compareVersionId,
    components,
    fitSelection,
    flatPalette,
    ghostOtherLayers,
    iconOnlyAssets,
    leftPanel,
    leftPanelOpen,
    libCollapsed,
    localeId,
    moduleStack,
    nodeByCompPin,
    openSettingsSupport,
    ownershipFrontierSnap,
    ownershipState,
    paletteFocus,
    paletteGroups,
    placeCpuFactory,
    placePocketModule,
    placeType,
    projectLive,
    refresh,
    selectLayer,
    selectedIds,
    selectedWireIds,
    setAssetQuery,
    setCompareVersionId,
    setGhostOtherLayers,
    setInspectorTab,
    setLayers,
    setLibCollapsed,
    setLeftPanel,
    setPaletteFocus,
    setRightPanelOpen,
    setSelectedIds,
    setSelectedWireIds,
    setTool,
    setVersionDiff,
    setVersionName,
    simValues,
    syncLayersFromDoc,
    tool,
    treeFocusRequest,
    versionActions,
    versionDiff,
    versionName,
    versions,
    wires,
  } = props.ctx;
  const { saveNamedVersion, compareNamedVersion, restoreNamedVersion } = versionActions;
  return (
    <StudioLeftRail
      open={leftPanelOpen()}
      locale={localeId()}
      panel={leftPanel()}
      onPanelChange={setLeftPanel}
      assets={{
        query: assetQuery(),
        focusIndex: paletteFocus(),
        groups: paletteGroups(),
        flatItems: flatPalette(),
        collapsedGroups: libCollapsed(),
        iconOnly: iconOnlyAssets(),
        placeType: placeType(),
        tool: tool(),
        activeMission: activeMission(),
        components: components(),
        onQueryChange: (query) => {
          setAssetQuery(query);
          setPaletteFocus(0);
        },
        onFocusChange: setPaletteFocus,
        onGroupCollapsedChange: (groupId, collapsed) =>
          setLibCollapsed((groups) => ({ ...groups, [groupId]: collapsed })),
        onChoose: (item) => choosePlaceType(item.typeId),
      }}
      layers={{
        objectTreeFocusRequest: treeFocusRequest(),
        layers: circuitLayers(),
        activeLayerId: activeLayerId(),
        components: components(),
        wires: wires(),
        nodeByCompPin: nodeByCompPin(),
        values: simValues(),
        selectedIds: selectedIds(),
        selectedWireIds: selectedWireIds(),
        hierarchy: [
          projectLive().circuits[0]?.name ?? "Main",
          ...moduleStack().map(
            (id) => projectLive().circuits.find((circuit) => circuit.id === id)?.name ?? id,
          ),
        ],
        ghostOtherLayers: ghostOtherLayers(),
        ownership: ownershipState(),
        ownershipFrontier: ownershipFrontierSnap(),
        achievements: achievements(),
        onOpenSupport: openSettingsSupport,
        onGhostOtherLayersChange: (ghost) => {
          setGhostOtherLayers(ghost);
          refresh();
        },
        onAddLayer: () => {
          if (!binding) return;
          selectLayer(
            addLayer(
              binding,
              t("layers.floorName", localeId()).replace("{n}", String(circuitLayers().length)),
            ).id,
          );
        },
        onToggleLayerVisibility: (layerId) => {
          if (!binding) return;
          setLayers(
            binding,
            circuitLayers().map((layer) =>
              layer.id === layerId ? { ...layer, visible: layer.visible === false } : layer,
            ),
          );
          syncLayersFromDoc();
          refresh();
        },
        onSelectLayer: selectLayer,
        onSelectComponent: (componentId) => {
          setSelectedIds([componentId]);
          setTool("select");
          setInspectorTab("props");
          setRightPanelOpen(true);
          queueMicrotask(() => {
            refresh();
            fitSelection();
          });
        },
        onToggleComponent: (componentId) => {
          setSelectedIds((current) => toggleComponentSelection(current, componentId));
          setSelectedWireIds([]);
          setTool("select");
        },
        onSelectWire: (wireId) => {
          setSelectedIds([]);
          setSelectedWireIds([wireId]);
          setTool("select");
          queueMicrotask(() => refresh());
        },
        onPlacePocketModule: placePocketModule,
        onPlaceCpuFactory: () => placeCpuFactory("rv32i-single"),
      }}
      versions={{
        name: versionName(),
        versions: versions(),
        diff: versionDiff(),
        comparedVersionId: compareVersionId(),
        onNameChange: setVersionName,
        onSave: saveNamedVersion,
        onOpenSupport: () => openSettingsSupport("progress"),
        onClearDiff: () => {
          setVersionDiff(null);
          setCompareVersionId(null);
        },
        onCompare: compareNamedVersion,
        onRestore: restoreNamedVersion,
      }}
    />
  );
}

/** Top bar: circuit switcher, history, mute/pause, command palette, settings sheet. */
export function StudioTopBarSection(props: {
  ctx: Pick<
    StudioViewCtx,
    | "achievements"
    | "canRedo"
    | "canUndo"
    | "cleanMode"
    | "currentWorkspaceProject"
    | "deckMode"
    | "desktopInfo"
    | "exportBlif"
    | "exportStudyData"
    | "studyConsent"
    | "setStudyConsent"
    | "foldModule"
    | "forceReduceMotion"
    | "importExport"
    | "localeId"
    | "missionAssist"
    | "moduleStack"
    | "moreOpen"
    | "muteSimSound"
    | "openSettingsSupport"
    | "performHistory"
    | "perfMode"
    | "playMs"
    | "projectLive"
    | "props"
    | "refreshCircuitLibrary"
    | "resetAllProgress"
    | "runAgentBuilder"
    | "runSim"
    | "saveBlueprint"
    | "setCampaignTick"
    | "setCleanMode"
    | "setCompletedMissions"
    | "setDeckMode"
    | "setForceReduceMotion"
    | "setInspectorTab"
    | "setLeftPanel"
    | "setLocaleId"
    | "setMissionOpen"
    | "setModuleStack"
    | "setMoreOpen"
    | "setMuteSimSound"
    | "setPausedStudio"
    | "setPerfMode"
    | "setProjectLive"
    | "setRightPanelOpen"
    | "setSettingsOpen"
    | "setSettingsSupportOpen"
    | "setStayOnClear"
    | "setStatus"
    | "setUiScale"
    | "settingsOpen"
    | "settingsSupportOpen"
    | "stayOnClear"
    | "status"
    | "uiScale"
    | "undo"
    | "versionActions"
  >;
}) {
  const {
    achievements,
    canRedo,
    canUndo,
    cleanMode,
    currentWorkspaceProject,
    deckMode,
    desktopInfo,
    exportBlif,
    exportStudyData,
    studyConsent,
    setStudyConsent,
    foldModule,
    forceReduceMotion,
    importExport,
    localeId,
    missionAssist,
    moduleStack,
    moreOpen,
    muteSimSound,
    openSettingsSupport,
    performHistory,
    perfMode,
    playMs,
    projectLive,
    props: viewProps,
    refreshCircuitLibrary,
    resetAllProgress,
    runAgentBuilder,
    runSim,
    saveBlueprint,
    setCampaignTick,
    setCleanMode,
    setCompletedMissions,
    setDeckMode,
    setForceReduceMotion,
    setInspectorTab,
    setLeftPanel,
    setLocaleId,
    setMissionOpen,
    setModuleStack,
    setMoreOpen,
    setMuteSimSound,
    setPausedStudio,
    setPerfMode,
    setProjectLive,
    setRightPanelOpen,
    setSettingsOpen,
    setSettingsSupportOpen,
    setStayOnClear,
    setStatus,
    setUiScale,
    settingsOpen,
    settingsSupportOpen,
    stayOnClear,
    status,
    uiScale,
    undo,
    versionActions,
  } = props.ctx;
  const { saveVersion } = versionActions;
  const { exportVhdl, exportVerilog } = importExport;
  return (
    <StudioTopBar
      locale={localeId()}
      circuitSwitcher={{
        locale: localeId(),
        circuitId: viewProps.circuitId,
        circuitName: viewProps.circuitName,
        circuits: projectLive().circuits,
        moduleStack: moduleStack(),
        onSelectCircuit: (id) => {
          const root = projectLive().circuits[0]?.id;
          setModuleStack(navigateModuleStack(viewProps.project.id, id, root));
          viewProps.onSelectCircuit(id);
          const name = projectLive().circuits.find((circuit) => circuit.id === id)?.name ?? id;
          setStatus(circuitSelectedStatus(localeId(), name));
        },
        onOpenSupport: openSettingsSupport,
        onCreateCircuit: () => {
          const result = addCircuitToProject(
            viewProps.project.id,
            nextCircuitName(t("status.circuitName", localeId()), projectLive().circuits.length),
          );
          if (!result) return;
          setProjectLive(result.project);
          viewProps.onSelectCircuit(result.circuitId);
          setStatus(circuitCreatedStatus(localeId(), result.project.circuits, result.circuitId));
          void refreshCircuitLibrary();
        },
      }}
      canUndo={canUndo()}
      canRedo={canRedo()}
      status={status()}
      muted={muteSimSound()}
      moreOpen={moreOpen()}
      aiEnabled={missionAssist().aiEnabled}
      onUndo={() => performHistory(false)}
      onRedo={() => undo?.redo()}
      onMuteChange={(value) => {
        setMuteSimSound(value);
        persistStudioFlag("circuit-studio.mute", value);
        setStatus(muteStatus(localeId(), value));
      }}
      onPause={() => setPausedStudio(true)}
      onMoreOpenChange={setMoreOpen}
      onCommand={createStudioTopBarCommandHandler({
        closeMore: () => setMoreOpen(false),
        runSim,
        openMission: () => setMissionOpen(true),
        openDebug: () => {
          setInspectorTab("debug");
          setRightPanelOpen(true);
          window.dispatchEvent(new CustomEvent("cs:open-debug"));
        },
        exportVhdl,
        exportVerilog,
        exportBlif,
        runAgent: runAgentBuilder,
        saveBlueprint,
        foldModule: () => {
          void foldModule();
        },
        openAchievements: () => {
          setLeftPanel("layers");
          setStatus(t("menu.achievementsStatus", localeId()));
        },
        openSettings: () => setSettingsOpen(true),
        openSupport: () => openSettingsSupport("softlock"),
        openResetViaSupport: () => {
          setSettingsSupportOpen(true);
          setSettingsOpen(true);
          setStatus(t("status.openSupportBeforeReset", localeId()));
        },
        saveVersion,
      })}
      onShare={() => {
        setRightPanelOpen(true);
        setInspectorTab("share");
      }}
      settings={createStudioTopBarSettings({
        open: settingsOpen(),
        locale: localeId(),
        getBackupProject: currentWorkspaceProject,
        desktopInfo: desktopInfo(),
        playMs: playMs(),
        supportOpen: settingsSupportOpen(),
        unlockedAchievements: achievements().unlocked,
        cleanMode: cleanMode(),
        performanceMode: perfMode(),
        stayOnClear: stayOnClear(),
        reduceMotion: forceReduceMotion(),
        muted: muteSimSound(),
        deckMode: deckMode(),
        uiScale: uiScale(),
        onClose: () => setSettingsOpen(false),
        onSupportOpenChange: setSettingsSupportOpen,
        onOpenSupport: openSettingsSupport,
        onCleanModeChange: setCleanMode,
        setPerformanceMode: setPerfMode,
        setStayOnClear,
        onReduceMotionChange: (enabled) => {
          setForceReduceMotion(enabled);
          persistReduceMotion(enabled);
        },
        setMuted: setMuteSimSound,
        onDeckModeChange: (enabled) => {
          setDeckMode(enabled);
          persistDeckMode(enabled);
        },
        onUiScaleChange: (scale) => {
          setUiScale(scale);
          persistUiScale(scale);
        },
        onLocaleChange: (id) => {
          setLocale(id);
          setLocaleId(id);
          setStatus(languageStatus(id));
        },
        onExportStudyData: exportStudyData,
        studyConsent: studyConsent(),
        onStudyConsentChange: (granted) => {
          setStudyConsent(granted);
          setStatus(t("settings.studyConsentStatus", localeId()));
        },
        onResetCertification: () =>
          confirmAndReset(
            t("confirm.resetCertShort", localeId()),
            () => {
              resetLocalProgress("progress");
              resetCoreLabPass();
              setCompletedMissions([]);
              setCampaignTick((value) => value + 1);
              setStatus(t("status.progressResetHome", localeId()));
            },
            () => {
              window.location.href = "/";
            },
          ),
        onResetProgress: () =>
          confirmAndReset(
            t("confirm.resetCertDevice", localeId()),
            () => {
              resetLocalProgress("progress");
              setStatus(t("status.progressResetQuest", localeId()));
            },
            () => location.reload(),
          ),
        onResetProgressAndPrefs: () =>
          confirmAndReset(
            t("confirm.resetCertAndPrefs", localeId()),
            () => {
              resetLocalProgress("progress_and_prefs");
              setStatus(t("status.progressResetQuest", localeId()));
            },
            () => location.reload(),
          ),
        onResetAll: resetAllProgress,
      })}
    />
  );
}
