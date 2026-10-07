// Sections stay verbatim JSX moves from CircuitStudioView while the rail port
// keeps their session values and actions compiler-checked.

import type { StudioRailPort } from "./studioRailPort";
import type { JSX } from "solid-js";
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
import { addLayer, setLayers } from "@signal-foundry/collab";
import { addCircuitToProject } from "../lib/projectStore";
import { navigateModuleStack } from "../lib/modulePath";
import { uiText as t, setLocale } from "../lib/i18n";
import { resetLocalProgress } from "../lib/softlockRecovery";
import { resetCoreLabPass } from "../lib/coreLabGate";
import { persistReduceMotion } from "../lib/reduceMotion";
import { persistDeckMode } from "../lib/deckDetect";
import { persistUiScale } from "../lib/uiScale";
import { workspacePolicyFromMetadata } from "../lib/experience";

/** Left rail: asset palette, layers/object tree, and version history panels. */
export function StudioLeftRailSection(props: {
  ctx: Pick<
    StudioRailPort,
    | "activeLayerId"
    | "activeMission"
    | "achievements"
    | "assetQuery"
    | "paletteBrowseAll"
    | "binding"
    | "blueprints"
    | "blueprintStamp"
    | "blueprintActions"
    | "canMutate"
    | "choosePlaceType"
    | "circuitLayers"
    | "circuitLibrary"
    | "components"
    | "compareVersionId"
    | "compactShell"
    | "dropPalettePart"
    | "revealSelection"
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
    | "setPaletteBrowseAll"
    | "setCompareVersionId"
    | "setGhostOtherLayers"
    | "setInspectorTab"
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
  onClose: () => void;
}) {
  const {
    activeLayerId,
    activeMission,
    achievements,
    assetQuery,
    paletteBrowseAll,
    binding,
    canMutate,
    choosePlaceType,
    circuitLayers,
    circuitLibrary,
    components,
    compareVersionId,
    dropPalettePart,
    revealSelection,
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
    setPaletteBrowseAll,
    setCompareVersionId,
    setGhostOtherLayers,
    setInspectorTab,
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
      onClose={props.onClose}
      assets={{
        query: assetQuery(),
        browseAll: paletteBrowseAll(),
        onBrowseAllChange: (all) => {
          setPaletteBrowseAll(all);
          setAssetQuery("");
          setPaletteFocus(0);
        },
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
        onDrop: (item, point) => dropPalettePart(item.typeId, point),
        ...(props.ctx.blueprints && props.ctx.blueprintActions
          ? {
              savedPatterns: {
                patterns: props.ctx.blueprints(),
                armedId: props.ctx.blueprintStamp?.()?.id,
                readOnly: !canMutate?.(),
                onChoose: props.ctx.blueprintActions.armBlueprint,
                onRename: props.ctx.blueprintActions.renameBlueprint,
                onRefresh: props.ctx.blueprintActions.refreshLibrary,
              },
            }
          : {}),
      }}
      layers={{
        readOnly: !canMutate?.(),
        objectTreeFocusRequest: treeFocusRequest(),
        layers: circuitLayers(),
        activeLayerId: activeLayerId(),
        components: components(),
        wires: wires(),
        circuitLibrary: circuitLibrary?.(),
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
          if (!binding || !canMutate?.()) return;
          selectLayer(
            addLayer(
              binding,
              t("layers.floorName", localeId()).replace("{n}", String(circuitLayers().length)),
            ).id,
          );
        },
        onToggleLayerVisibility: (layerId) => {
          if (!binding || !canMutate?.()) return;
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
          setSelectedWireIds([]);
          setTool("select");
          setInspectorTab("props");
          if (!props.ctx.compactShell?.()) setRightPanelOpen(true);
          queueMicrotask(() => {
            refresh();
            revealSelection();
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
  viewSwitcher?: JSX.Element;
  ctx: Pick<
    StudioRailPort,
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
    versionActions,
  } = props.ctx;
  const { saveVersion } = versionActions;
  const { exportVhdl, exportVerilog } = importExport;
  return (
    <StudioTopBar
      viewSwitcher={props.viewSwitcher}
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
      showShare={workspacePolicyFromMetadata(projectLive().metadata).showCollaborationAdmin}
      onUndo={() => performHistory(false)}
      onRedo={() => performHistory(true)}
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
        openMission: () => {
          setInspectorTab("mission");
          setRightPanelOpen(true);
        },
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
        onStatus: setStatus,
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
