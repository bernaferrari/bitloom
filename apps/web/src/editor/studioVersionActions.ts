import type { CircuitBinding, NamedVersion } from "@signal-foundry/collab";
import type { Doc } from "yjs";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { AnalyticsEvent } from "../lib/analytics";
import {
  applyStudioVersionCompare,
  type StudioVersionSnapPart,
  type StudioVersionSnapWire,
} from "./studioVersionDiff";
import type { StudioCircuitDiff } from "./VersionHistoryPanel";
import { autoCheckpointShouldSkip, circuitSignatureFrom } from "./studioLeftoverSelectionModel";
import {
  loadProjectVersions,
  persistProjectVersions,
  projectVersionsStorageKey,
} from "./studioVersionStorage";

export type StudioNamedVersion = NamedVersion;

type VersionSnap = Readonly<{
  components: readonly StudioVersionSnapPart[];
  wires: readonly StudioVersionSnapWire[];
}>;

export type StudioVersionActionPorts = Readonly<{
  locale: () => LocaleId;
  projectId: string;
  circuitId: string;
  binding: () => CircuitBinding | undefined;
  bindingDoc: () => Doc | undefined;
  versions: () => readonly NamedVersion[];
  setVersions: (list: NamedVersion[]) => void;
  setStatus: (status: string) => void;
  setVersionName: (name: string) => void;
  versionName: () => string;
  captureVersion: (binding: CircuitBinding, name: string) => NamedVersion;
  applyVersionUpdate: (doc: Doc, update: number[]) => void;
  createTempBinding: (circuitId: string) => Readonly<{ binding: CircuitBinding; doc: Doc }>;
  rebindCircuitDoc: (binding: CircuitBinding) => void;
  resetUndoForActiveBinding: () => void;
  refresh: () => void;
  setVersionDiff: (diff: StudioCircuitDiff | null) => void;
  setCompareVersionId: (id: string | null) => void;
  snapshotCircuit: (binding: CircuitBinding) => VersionSnap;
  toYComponents: Parameters<typeof applyStudioVersionCompare>[0]["toYComponents"];
  toYWires: Parameters<typeof applyStudioVersionCompare>[0]["toYWires"];
  diffCircuits: Parameters<typeof applyStudioVersionCompare>[0]["diffCircuits"];
  track: (event: Extract<AnalyticsEvent, { type: "version_save" | "version_restore" }>) => void;
  listComponents: () => readonly Readonly<{
    id: string;
    typeId: string;
    x: number;
    y: number;
    label?: string;
    inputValue?: string;
  }>[];
  listWires: () => readonly Readonly<{ id: string; points: readonly number[] }>[];
  storage: {
    getItem: (key: string) => string | null;
    setItem: (key: string, value: string) => void;
  };
  isActive?: () => boolean;
}>;

export function createStudioVersionActions(p: StudioVersionActionPorts) {
  function versionsKey() {
    return projectVersionsStorageKey(p.projectId);
  }

  function loadVersions(): StudioNamedVersion[] {
    return loadProjectVersions(p.storage, p.projectId, p.circuitId);
  }

  function persistVersions(list: StudioNamedVersion[]) {
    const captured = list[0];
    const next = captured
      ? persistProjectVersions(p.storage, p.projectId, p.circuitId, list.slice(1), captured)
      : [];
    p.setVersions(next);
  }

  function saveNamedVersion() {
    if (p.isActive && !p.isActive()) return;
    const binding = p.binding();
    if (!binding) return;
    const name =
      p.versionName().trim() ||
      t("status.versionName", p.locale()).replace("{n}", String(p.versions().length + 1));
    const ver = p.captureVersion(binding, name);
    persistVersions([ver, ...p.versions()].slice(0, 40));
    p.setVersionName("");
    p.setStatus(t("status.savedNamed", p.locale()).replace("{name}", name));
    p.track({ type: "version_save", name });
  }

  function snapshotNamedVersion(ver: NamedVersion): VersionSnap {
    const tmp = p.createTempBinding(p.circuitId || "ver");
    p.applyVersionUpdate(tmp.doc, ver.update);
    p.rebindCircuitDoc(tmp.binding);
    return p.snapshotCircuit(tmp.binding);
  }

  function restoreNamedVersion(ver: NamedVersion) {
    if (p.isActive && !p.isActive()) return;
    const binding = p.binding();
    const doc = p.bindingDoc();
    if (!binding || !doc) return;
    p.applyVersionUpdate(doc, ver.update);
    p.rebindCircuitDoc(binding);
    p.resetUndoForActiveBinding();
    p.refresh();
    p.setVersionDiff(null);
    p.setCompareVersionId(null);
    p.setStatus(t("status.restoredNamed", p.locale()).replace("{name}", ver.name));
    p.track({ type: "version_restore", name: ver.name });
  }

  function compareNamedVersion(ver: NamedVersion) {
    if (p.isActive && !p.isActive()) return;
    const binding = p.binding();
    if (!binding) return;
    const { rich, summary } = applyStudioVersionCompare({
      locale: p.locale(),
      left: snapshotNamedVersion(ver),
      right: p.snapshotCircuit(binding),
      toYComponents: p.toYComponents,
      toYWires: p.toYWires,
      diffCircuits: p.diffCircuits,
    });
    p.setVersionDiff(rich);
    p.setCompareVersionId(ver.id);
    p.setStatus(
      t("status.diffVs", p.locale()).replace("{name}", ver.name).replace("{summary}", summary),
    );
  }

  function circuitSignature(): string {
    if (!p.binding()) return "";
    return circuitSignatureFrom(p.listComponents(), p.listWires());
  }

  let autoCheckpointTimer: ReturnType<typeof setTimeout> | undefined;
  let lastAutoSig = "";

  function scheduleAutoCheckpoint() {
    const scheduledBinding = p.binding();
    if (!scheduledBinding) return;
    if (autoCheckpointTimer) clearTimeout(autoCheckpointTimer);
    autoCheckpointTimer = setTimeout(() => {
      if (p.isActive && !p.isActive()) return;
      if (p.binding() !== scheduledBinding) return;
      const sig = circuitSignature();
      const empty = p.listComponents().length === 0 && p.listWires().length === 0;
      if (autoCheckpointShouldSkip(sig, lastAutoSig, empty)) {
        if (sig && empty) lastAutoSig = sig;
        return;
      }
      lastAutoSig = sig;
      const ver = p.captureVersion(scheduledBinding, `Auto ${new Date().toLocaleTimeString()}`);
      persistVersions(
        [ver, ...p.versions()].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 40),
      );
    }, 2500);
  }

  function saveVersion() {
    if (p.isActive && !p.isActive()) return;
    const binding = p.binding();
    if (!binding) return;
    const v = p.captureVersion(binding, `Checkpoint ${p.versions().length + 1}`);
    const next = persistProjectVersions(p.storage, p.projectId, p.circuitId, p.versions(), v);
    p.setVersions(next);
    p.setStatus(t("status.savedFile", p.locale()).replace("{name}", v.name));
  }

  return {
    versionsKey,
    loadVersions,
    persistVersions,
    saveNamedVersion,
    restoreNamedVersion,
    compareNamedVersion,
    circuitSignature,
    snapshotNamedVersion,
    scheduleAutoCheckpoint,
    saveVersion,
    dispose: () => {
      if (autoCheckpointTimer) clearTimeout(autoCheckpointTimer);
      autoCheckpointTimer = undefined;
    },
  };
}
