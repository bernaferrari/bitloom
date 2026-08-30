import { uiText as t, type LocaleId } from "../lib/i18n";
import type { AnalyticsEvent } from "../lib/analytics";
import type { DesktopBridge } from "../lib/desktop";
import type { CircuitBinding, YComponent, YWire } from "@signal-foundry/collab";
import {
  circuitDownloadStem,
  circuitFileDocument,
  circuitPartsSnapshot,
  importedCircuitSnapshot,
} from "./studioCircuitExport";

/** The stable component projection consumed by file/export serializers. */
export type StudioExportMediaPart = Pick<YComponent, "typeId" | "x" | "y" | "label" | "variant">;

/** The stable wire projection consumed by file/export serializers. */
export type StudioExportMediaWire = Pick<YWire, "points">;

export type StudioImportedCircuitSnapshot = ReturnType<typeof importedCircuitSnapshot>;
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
  getDesktopBridge: () => StudioDesktopFileBridge | null;
  restoreSnapshot: (binding: CircuitBinding, snap: StudioImportedCircuitSnapshot) => void;
  refresh: () => void;
  setStatus: (status: string) => void;
  track: (event: StudioExportTrack) => void;
}>;

function circuitFilePayload(p: StudioCopyRemixJsonPorts) {
  if (!p.binding()) return null;
  return circuitFileDocument(p.projectName, p.circuitName, p.listComponents(), p.listWires());
}

export function applyExportPng(p: StudioExportPngPorts): void {
  if (!p.canvas) return;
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
  if (!p.binding()) return;
  const payload = {
    name: p.projectName,
    circuit: p.circuitName,
    ...circuitPartsSnapshot(p.listComponents(), p.listWires()),
  };
  await p.writeClipboard(JSON.stringify(payload, null, 2));
  p.setStatus(t("status.remixCopied", p.locale()));
  p.track({ type: "export", kind: "remix" });
}

export async function applyDesktopSaveCircuit(p: StudioDesktopSaveCircuitPorts): Promise<void> {
  const bridge = p.getDesktopBridge();
  const payload = circuitFilePayload(p);
  if (!bridge || !payload) {
    await applyCopyRemixJson(p);
    return;
  }
  const name = `${circuitDownloadStem(p.projectName)}.json`;
  await bridge.saveFile?.({
    name,
    data: JSON.stringify(payload, null, 2),
    mime: "application/json",
  });
  p.setStatus(t("status.savedFile", p.locale()).replace("{name}", name));
  p.track({ type: "export", kind: "remix" });
}

export async function applyDesktopOpenCircuit(p: StudioDesktopOpenCircuitPorts): Promise<void> {
  const bridge = p.getDesktopBridge();
  const binding = p.binding();
  if (!bridge || !binding) return;
  const file = await bridge.openFile?.({ accept: "application/json,.json" });
  if (!file) {
    p.setStatus(t("status.openCanceled", p.locale()));
    return;
  }
  try {
    const data = JSON.parse(file.data) as {
      components?: { typeId: string; x: number; y: number; label?: string; variant?: string }[];
      wires?: { points: number[] }[];
    };
    const imported = importedCircuitSnapshot(data);
    p.restoreSnapshot(binding, {
      components: imported.components.map((component) => ({ ...component, id: component.id })),
      wires: imported.wires,
    });
    p.refresh();
    p.setStatus(t("status.openedPath", p.locale()).replace("{path}", file.name));
    p.track({ type: "export", kind: "logisim-import" });
  } catch {
    p.setStatus(t("status.openFailed", p.locale()));
  }
}
