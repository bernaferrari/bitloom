import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  isPackedBusInput,
  nextPackedInputBits,
  planInputDriveToggle,
  seedDemoNotId,
} from "./studioSimRun";

export type StudioInputDriveTogglePorts = Readonly<{
  components: readonly { id: string; typeId: string }[];
  compId: string;
  packedBits: readonly string[];
  currentDrive: string;
  packedName: string;
  scalarName: string;
  locale: LocaleId;
  bindingReady: boolean;
  simRunning: boolean;
  dispatchPacked: (id: string, value: string) => void;
  setDrives: (next: Record<string, "0" | "1">) => void;
  setStatus: (message: string) => void;
  setSimRunning: (running: boolean) => void;
  runSim: () => void;
  refresh: () => void;
}>;

export function applyStudioInputDriveToggle(p: StudioInputDriveTogglePorts): void {
  const packed = p.components.find(
    (component) => component.id === p.compId && isPackedBusInput(component.typeId),
  );
  const plan = planInputDriveToggle({
    packed: packed ? { id: packed.id, typeId: packed.typeId, name: p.packedName } : undefined,
    currentDrive: p.currentDrive,
  });
  if (plan.kind === "packed") {
    const value = nextPackedInputBits(p.packedBits).join("");
    if (p.bindingReady) {
      p.dispatchPacked(plan.id, value);
      p.refresh();
    }
    p.setStatus(
      t("status.packedInput", p.locale).replace("{name}", plan.name).replace("{value}", value),
    );
  } else {
    p.setDrives({ [p.compId]: plan.next });
    p.setStatus(
      t("status.arrowNext", p.locale).replace("{name}", p.scalarName).replace("{next}", plan.next),
    );
  }
  if (!p.simRunning) p.setSimRunning(true);
  p.runSim();
}

export type StudioFirstLightPorts = Readonly<{
  canMutate: boolean;
  locale: LocaleId;
  listPlaced: () => readonly { id: string; typeId: string }[];
  dispatchSeed: () => void;
  track: (typeId: string) => void;
  setSeededEmpty: () => void;
  setStatus: (message: string) => void;
  setSelectedIds: (ids: string[]) => void;
  setTool: (tool: string) => void;
  refresh: () => void;
  afterSeed: () => void;
  runSim: () => void;
}>;

export function seedStudioFirstLight(p: StudioFirstLightPorts): void {
  if (!p.canMutate) return;
  p.dispatchSeed();
  p.track("C-INPUT");
  p.track("C-NOT");
  p.track("C-OUTPUT");
  p.track("wire");
  p.track("wire");
  p.setSeededEmpty();
  p.setStatus(t("status.firstLightHint", p.locale));
  p.afterSeed();
  const notId = seedDemoNotId(p.listPlaced());
  if (notId) p.setSelectedIds([notId]);
  p.setTool("select");
  p.refresh();
  p.runSim();
}

export function freezeStudioSim(
  p: Readonly<{
    clearClock: () => void;
    setClockOn: (on: boolean) => void;
    setSimRunning: (on: boolean) => void;
    setSimNote: (note: string) => void;
    setStatus: (status: string) => void;
    locale: LocaleId;
  }>,
): void {
  p.clearClock();
  p.setClockOn(false);
  p.setSimRunning(false);
  p.setSimNote(t("status.simFrozenNote", p.locale));
  p.setStatus(t("status.simFrozen", p.locale));
}

export function toggleStudioClock(
  p: Readonly<{
    clockOn: boolean;
    locale: LocaleId;
    clearClock: () => void;
    setClockOn: (on: boolean) => void;
    setStatus: (status: string) => void;
    startClock: () => void;
  }>,
): "stop" | "start" {
  if (p.clockOn) {
    p.clearClock();
    p.setClockOn(false);
    p.setStatus(t("status.clockStopped", p.locale));
    return "stop";
  }
  p.setClockOn(true);
  p.setStatus(t("status.clockRunning", p.locale));
  p.startClock();
  return "start";
}
