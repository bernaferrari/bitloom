import { uiText as t, type LocaleId } from "../lib/i18n";
import type { AnalyticsEvent } from "../lib/analytics";
import type { DesktopBridge } from "../lib/desktop";
import type { ProjectDocument } from "@signal-foundry/project-model";
import {
  collectPortableCircuitModules,
  parsePortableCircuitFile,
  type PortableCircuitSnapshot,
} from "./portableCircuitModules";
import {
  listJunctions,
  listLayers,
  getActiveLayerId,
  type CircuitBinding,
} from "@signal-foundry/collab";
import {
  circuitDownloadStem,
  circuitFileDocument,
  type CircuitPartSnapshot,
  type CircuitWireSnapshot,
} from "./studioCircuitExport";

/** The stable component projection consumed by file/export serializers. */
export type StudioExportMediaPart = CircuitPartSnapshot;

/** The stable wire projection consumed by file/export serializers. */
export type StudioExportMediaWire = CircuitWireSnapshot;

export type StudioImportedCircuitSnapshot = PortableCircuitSnapshot;
export type StudioDesktopFileBridge = Pick<DesktopBridge, "saveFile" | "openFile">;
export type StudioExportTrack = Extract<AnalyticsEvent, { type: "export" }>;

export type StudioExportPngPorts = Readonly<{
  locale: () => LocaleId;
  projectName: string;
  canvas: { toDataURL(type: string): string } | null | undefined;
  downloadUrl: (url: string, filename: string) => void;
  setStatus: (status: string) => void;
  track: (event: StudioExportTrack) => void;
}>;

export type StudioCopyRemixJsonPorts = Readonly<{
  locale: () => LocaleId;
  projectName: string;
  circuitName: string;
  project?: () => ProjectDocument;
  binding: () => CircuitBinding | null | undefined;
  listComponents: () => readonly StudioExportMediaPart[];
  listWires: () => readonly StudioExportMediaWire[];
  writeClipboard: (text: string) => Promise<void>;
  setStatus: (status: string) => void;
  track: (event: StudioExportTrack) => void;
}>;

export type StudioDesktopSaveCircuitPorts = StudioCopyRemixJsonPorts &
  Readonly<{
    getDesktopBridge: () => StudioDesktopFileBridge | null;
  }>;

export type StudioDesktopOpenCircuitPorts = Readonly<{
  locale: () => LocaleId;
  binding: () => CircuitBinding | null | undefined;
  canMutate: () => boolean;
  getDesktopBridge: () => StudioDesktopFileBridge | null;
  restoreSnapshot: (binding: CircuitBinding, snap: StudioImportedCircuitSnapshot) => void | boolean;
  refresh: () => void;
  setStatus: (status: string) => void;
  track: (event: StudioExportTrack) => void;
}>;

async function circuitFilePayload(p: StudioCopyRemixJsonPorts) {
  const binding = p.binding();
  if (!binding) return null;
  const components = p.listComponents();
  const payload = circuitFileDocument(p.projectName, p.circuitName, components, p.listWires(), {
    junctions: listJunctions(binding),
    layers: listLayers(binding),
    activeLayerId: getActiveLayerId(binding),
  });
  const modules = await collectPortableCircuitModules(components, p.project?.());
  return modules.length ? { ...payload, modules } : payload;
}

export function applyExportPng(p: StudioExportPngPorts): void {
  if (!p.canvas) {
    p.setStatus(t("status.pngFailed", p.locale()));
    return;
  }
  try {
    const url = p.canvas.toDataURL("image/png");
    p.downloadUrl(url, `${circuitDownloadStem(p.projectName)}.png`);
    p.setStatus(t("status.pngDownloaded", p.locale()));
    p.track({ type: "export", kind: "png" });
  } catch {
    p.setStatus(t("status.pngFailed", p.locale()));
  }
}

export async function applyCopyRemixJson(p: StudioCopyRemixJsonPorts): Promise<void> {
  const payload = await circuitFilePayload(p);
  if (!payload) throw new Error("Circuit is not ready to copy");
  await p.writeClipboard(JSON.stringify(payload, null, 2));
  p.setStatus(t("status.remixCopied", p.locale()));
  p.track({ type: "export", kind: "remix" });
}

export async function applyDesktopSaveCircuit(p: StudioDesktopSaveCircuitPorts): Promise<void> {
  const bridge = p.getDesktopBridge();
  const payload = await circuitFilePayload(p);
  if (!bridge || !payload) {
    await applyCopyRemixJson(p);
    return;
  }
  const name = `${circuitDownloadStem(p.projectName)}.json`;
  try {
    const result = await bridge.saveFile?.({
      name,
      data: JSON.stringify(payload, null, 2),
      mime: "application/json",
    });
    if (result && !result.ok) {
      p.setStatus(
        t(result.error === "cancelled" ? "status.saveCanceled" : "status.saveFailed", p.locale()),
      );
      return;
    }
  } catch {
    p.setStatus(t("status.saveFailed", p.locale()));
    return;
  }
  p.setStatus(t("status.savedFile", p.locale()).replace("{name}", name));
  p.track({ type: "export", kind: "remix" });
}

export async function applyDesktopOpenCircuit(p: StudioDesktopOpenCircuitPorts): Promise<void> {
  const bridge = p.getDesktopBridge();
  const binding = p.binding();
  if (!bridge || !binding || !p.canMutate() || binding.doc.isDestroyed) return;
  try {
    const file = await bridge.openFile?.({ accept: "application/json,.json" });
    if (p.binding() !== binding || !p.canMutate() || binding.doc.isDestroyed) return;
    if (!file) {
      p.setStatus(t("status.openCanceled", p.locale()));
      return;
    }
    const imported = parsePortableCircuitFile(file.data);
    if (p.restoreSnapshot(binding, imported) === false) return;
    p.refresh();
    p.setStatus(t("status.openedPath", p.locale()).replace("{path}", file.name));
    p.track({ type: "export", kind: "logisim-import" });
  } catch {
    p.setStatus(t("status.openFailed", p.locale()));
  }
}
