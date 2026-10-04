import { uiText as t, type LocaleId } from "../lib/i18n";
import { clockNextPhase, isPackedBusInput, scaffoldSimDecision } from "./studioSimRun";
import type { ComponentId } from "@signal-foundry/core";
import type { Mission } from "../lib/missions";
import {
  applyStudioInputDriveToggle,
  freezeStudioSim,
  seedStudioFirstLight,
  toggleStudioClock,
} from "./studioSimControl";
import { firstLightSeedCommand } from "./workspace/starterCircuit";
import { listComponents, type CircuitBinding, type YComponent } from "@signal-foundry/collab";
import type { Logic } from "@signal-foundry/simulator-js";
import type { BatchEditorCommand, UpdateComponentCommand } from "./document/commands";
import type { AnalyticsEvent } from "../lib/analytics";

export type StudioSimClockPorts = Readonly<{
  activeMission: () => Mission | null;
  getPredictionLocked: () => boolean;
  blueprintMode: () => boolean;
  missionAssistAllowSim: () => boolean;
  assistLabelLocalized: () => string;
  setStatus: (status: string) => void;
  locale: () => LocaleId;
  recordError: (id: string, code: string) => void;
  setSimRunning: (on: boolean) => void;
  refreshCircuitLibrary: () => Promise<unknown>;
  runSimSync: () => Promise<void>;
  setClockOn: (on: boolean) => void;
  clockOn: () => boolean;
  setSimNote: (note: string) => void;
  clearClockTimer: () => void;
  startClockTimer: () => void;
  simRunning: () => boolean;
  components: () => YComponent[];
  packedInputValueFor: (component: YComponent) => { bits: readonly string[] };
  inputDrives: () => Record<string, Logic>;
  setInputDrives: (drives: Record<string, Logic>) => void;
  componentDisplayName: (component: YComponent) => string;
  binding: () => CircuitBinding | undefined;
  canMutate: () => boolean;
  dispatchDocumentCommand: (command: UpdateComponentCommand | BatchEditorCommand) => unknown;
  track: (event: Extract<AnalyticsEvent, { type: "wire_add" | "component_place" }>) => void;
  setSeededEmpty: (empty: boolean) => void;
  setSelectedIds: (ids: string[]) => void;
  setTool: (tool: string) => void;
  refresh: () => void;
  fitCircuitToView: () => void;
  shouldAutoRunInputToggle?: () => boolean;
  clockStepPending?: () => boolean;
}>;

export interface StudioSimClockActions {
  runSim(): Promise<boolean>;
  freezeSim(): void;
  toggleClock(): void;
  toggleInputDrive(compId: string): void;
  seedDemo(): void;
}

/** Sim gate + clock toggle + input drive + first-light seed actions (verbatim move). */
export function createStudioSimClockActions(p: StudioSimClockPorts): StudioSimClockActions {
  async function runSim(): Promise<boolean> {
    const m = p.activeMission();
    if (
      m?.requirePrediction &&
      !p.getPredictionLocked() &&
      !p.blueprintMode() &&
      m.scaffold !== "blueprint"
    ) {
      // soft: do not block simulation
    }
    const simGate = scaffoldSimDecision({
      blueprintMode: p.blueprintMode(),
      scaffold: m?.scaffold,
      allowSim: p.missionAssistAllowSim(),
    });
    if (simGate.kind === "pause") {
      if (simGate.announce) {
        p.setStatus(
          t("status.scaffoldPaused", p.locale()).replace("{title}", p.assistLabelLocalized()),
        );
      }
      return false;
    }
    try {
      await p.refreshCircuitLibrary();
      await p.runSimSync();
      return true;
    } catch {
      const missionId = p.activeMission()?.id;
      if (missionId) p.recordError(missionId, "simulation.prepare-failed");
      p.setSimRunning(false);
      p.setStatus(t("status.simRunFailed", p.locale()));
      return false;
    }
  }

  function freezeSim() {
    freezeStudioSim({
      clearClock: p.clearClockTimer,
      setClockOn: p.setClockOn,
      setSimRunning: p.setSimRunning,
      setSimNote: p.setSimNote,
      setStatus: p.setStatus,
      locale: p.locale(),
    });
  }

  function toggleClock() {
    if (p.clockStepPending?.()) return;
    toggleStudioClock({
      clockOn: p.clockOn(),
      locale: p.locale(),
      clearClock: p.clearClockTimer,
      setClockOn: p.setClockOn,
      setStatus: p.setStatus,
      startClock: p.startClockTimer,
    });
  }

  function toggleInputDrive(compId: string) {
    if (p.clockStepPending?.()) return;
    const packedComponent = p
      .components()
      .find((component) => component.id === compId && isPackedBusInput(component.typeId));
    applyStudioInputDriveToggle({
      components: p.components(),
      compId,
      packedBits: packedComponent ? p.packedInputValueFor(packedComponent).bits : [],
      currentDrive: p.inputDrives()[compId] ?? "0",
      packedName: packedComponent ? p.componentDisplayName(packedComponent) : "In",
      scalarName: (() => {
        const part = p.components().find((component) => component.id === compId);
        return part ? p.componentDisplayName(part) : "In";
      })(),
      locale: p.locale(),
      bindingReady: !!p.binding(),
      simRunning: p.simRunning(),
      dispatchPacked: (id, value) => {
        p.dispatchDocumentCommand({
          type: "component.update",
          id: id as ComponentId,
          fields: { inputValue: value },
        });
      },
      setDrives: (next) => p.setInputDrives({ ...p.inputDrives(), ...next }),
      setStatus: p.setStatus,
      setSimRunning: p.setSimRunning,
      runSim: () => {
        if (p.shouldAutoRunInputToggle?.() === false) return;
        queueMicrotask(() => runSim());
      },
      refresh: p.refresh,
    });
  }

  function seedDemo() {
    if (!p.binding() || !p.canMutate()) return;
    const bound = p.binding();
    seedStudioFirstLight({
      canMutate: true,
      locale: p.locale(),
      listPlaced: () => listComponents(bound!),
      dispatchSeed: () => p.dispatchDocumentCommand(firstLightSeedCommand()),
      track: (typeId) =>
        p.track(typeId === "wire" ? { type: "wire_add" } : { type: "component_place", typeId }),
      setSeededEmpty: () => p.setSeededEmpty(true),
      setStatus: p.setStatus,
      setSelectedIds: p.setSelectedIds,
      setTool: p.setTool,
      refresh: p.refresh,
      afterSeed: () => {
        queueMicrotask(() => {
          p.fitCircuitToView();
          void p.refreshCircuitLibrary();
        });
      },
      runSim: () => queueMicrotask(() => runSim()),
    });
  }

  return {
    runSim,
    freezeSim,
    toggleClock,
    toggleInputDrive,
    seedDemo,
  };
}
