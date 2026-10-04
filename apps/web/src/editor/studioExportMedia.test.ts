import { describe, expect, it, vi } from "vitest";
import {
  createCircuitDoc,
  listJunctions,
  listLayers,
  getActiveLayerId,
  type CircuitBinding,
} from "@signal-foundry/collab";
import { uiText as t } from "../lib/i18n";
import { circuitFileDocument, parseCircuitFile } from "./studioCircuitExport";
import {
  applyCopyRemixJson,
  applyDesktopOpenCircuit,
  applyDesktopSaveCircuit,
  applyExportPng,
  type StudioExportMediaPart,
  type StudioImportedCircuitSnapshot,
} from "./studioExportMedia";

const parts: StudioExportMediaPart[] = [
  { typeId: "C-AND", x: 8, y: 16, label: "A", variant: "default" },
];
const wires = [{ points: [0, 0, 10, 0] }];
const testBinding = createCircuitDoc("export-test");
const details = () => ({
  junctions: listJunctions(testBinding),
  layers: listLayers(testBinding),
  activeLayerId: getActiveLayerId(testBinding),
});

function remixPorts(overrides: Partial<Parameters<typeof applyCopyRemixJson>[0]> = {}) {
  const clips: string[] = [];
  const statuses: string[] = [];
  const tracks: Array<{ type: string; kind: string }> = [];
  return {
    clips,
    statuses,
    tracks,
    ports: {
      locale: () => "en" as const,
      projectName: "My Circuit",
      circuitName: "main",
      binding: () => testBinding,
      canMutate: () => true,
      listComponents: () => parts,
      listWires: () => wires,
      writeClipboard: async (text: string) => {
        clips.push(text);
      },
      setStatus: (status: string) => {
        statuses.push(status);
      },
      track: (event: { type: "export"; kind: "remix" }) => {
        tracks.push(event);
      },
      ...overrides,
    },
  };
}

describe("studio export media", () => {
  it("skips PNG when the canvas is missing", () => {
    const downloads: Array<{ url: string; name: string }> = [];
    const statuses: string[] = [];
    applyExportPng({
      locale: () => "en",
      projectName: "My Circuit",
      canvas: null,
      downloadUrl: (url, name) => downloads.push({ url, name }),
      setStatus: (status) => statuses.push(status),
      track: () => undefined,
    });
    expect(downloads).toEqual([]);
    expect(statuses).toEqual([t("status.pngFailed", "en")]);
  });

  it("downloads a PNG data URL and tracks the export", () => {
    const downloads: Array<{ url: string; name: string }> = [];
    const statuses: string[] = [];
    const tracks: Array<{ type: string; kind: string }> = [];
    applyExportPng({
      locale: () => "en",
      projectName: "My Circuit",
      canvas: { toDataURL: (type) => `data:${type};base64,abc` },
      downloadUrl: (url, name) => downloads.push({ url, name }),
      setStatus: (status) => statuses.push(status),
      track: (event) => tracks.push(event),
    });
    expect(downloads).toEqual([{ url: "data:image/png;base64,abc", name: "my-circuit.png" }]);
    expect(statuses).toEqual([t("status.pngDownloaded", "en")]);
    expect(tracks).toEqual([{ type: "export", kind: "png" }]);
  });

  it("reports PNG failure when the canvas export throws", () => {
    const statuses: string[] = [];
    const tracks: Array<{ type: string; kind: string }> = [];
    applyExportPng({
      locale: () => "en",
      projectName: "My Circuit",
      canvas: {
        toDataURL: () => {
          throw new Error("tainted");
        },
      },
      downloadUrl: () => undefined,
      setStatus: (status) => statuses.push(status),
      track: (event) => tracks.push(event),
    });
    expect(statuses).toEqual([t("status.pngFailed", "en")]);
    expect(tracks).toEqual([]);
  });

  it("does not copy remix JSON without a binding", async () => {
    const { clips, statuses, tracks, ports } = remixPorts({ binding: () => null });
    await expect(applyCopyRemixJson(ports)).rejects.toThrow("not ready");
    expect(clips).toEqual([]);
    expect(statuses).toEqual([]);
    expect(tracks).toEqual([]);
  });

  it("copies remix JSON parts and tracks the export", async () => {
    const { clips, statuses, tracks, ports } = remixPorts();
    await applyCopyRemixJson(ports);
    expect(clips).toHaveLength(1);
    expect(JSON.parse(clips[0]!)).toEqual(
      circuitFileDocument("My Circuit", "main", parts, wires, details()),
    );
    expect(statuses).toEqual([t("status.remixCopied", "en")]);
    expect(tracks).toEqual([{ type: "export", kind: "remix" }]);
  });

  it("falls back to remix copy when desktop save has no bridge", async () => {
    const { clips, statuses, tracks, ports } = remixPorts();
    await applyDesktopSaveCircuit({
      ...ports,
      getDesktopBridge: () => null,
    });
    expect(clips).toHaveLength(1);
    expect(statuses).toEqual([t("status.remixCopied", "en")]);
    expect(tracks).toEqual([{ type: "export", kind: "remix" }]);
  });

  it("saves a circuit file document through the desktop bridge", async () => {
    const saved: Array<{ name: string; data: string; mime: string }> = [];
    const { clips, statuses, tracks, ports } = remixPorts();
    await applyDesktopSaveCircuit({
      ...ports,
      getDesktopBridge: () => ({
        saveFile: async (opts) => {
          saved.push(opts);
        },
      }),
    });
    expect(clips).toEqual([]);
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ name: "my-circuit.json", mime: "application/json" });
    expect(JSON.parse(saved[0]!.data)).toEqual(
      circuitFileDocument("My Circuit", "main", parts, wires, details()),
    );
    expect(statuses).toEqual([t("status.savedFile", "en").replace("{name}", "my-circuit.json")]);
    expect(tracks).toEqual([{ type: "export", kind: "remix" }]);
  });

  it("does not report a saved file when the desktop chooser is canceled or saving fails", async () => {
    for (const error of ["cancelled", "disk full"]) {
      const { statuses, tracks, ports } = remixPorts();
      await applyDesktopSaveCircuit({
        ...ports,
        getDesktopBridge: () => ({ saveFile: async () => ({ ok: false, error }) }),
      });
      expect(statuses).toEqual([
        t(error === "cancelled" ? "status.saveCanceled" : "status.saveFailed", "en"),
      ]);
      expect(tracks).toEqual([]);
    }
    const { statuses, tracks, ports } = remixPorts();
    await applyDesktopSaveCircuit({
      ...ports,
      getDesktopBridge: () => ({
        saveFile: async () => {
          throw new Error("disk unavailable");
        },
      }),
    });
    expect(statuses).toEqual([t("status.saveFailed", "en")]);
    expect(tracks).toEqual([]);
  });

  it("does not announce an opened circuit if workspace policy rejects the replacement", async () => {
    const refresh = vi.fn();
    const track = vi.fn();
    const setStatus = vi.fn();
    await applyDesktopOpenCircuit({
      locale: () => "en",
      binding: () => testBinding,
      canMutate: () => true,
      getDesktopBridge: () => ({
        openFile: async () => ({ name: "demo.json", data: '{"components":[]}' }),
      }),
      restoreSnapshot: () => false,
      refresh,
      track,
      setStatus,
    });
    expect(refresh).not.toHaveBeenCalled();
    expect(track).not.toHaveBeenCalled();
    expect(setStatus).not.toHaveBeenCalled();
  });

  it("does not open a circuit without a bridge or binding", async () => {
    const events: string[] = [];
    await applyDesktopOpenCircuit({
      locale: () => "en",
      binding: () => testBinding,
      canMutate: () => true,
      getDesktopBridge: () => null,
      restoreSnapshot: () => events.push("restore"),
      refresh: () => events.push("refresh"),
      setStatus: (status) => events.push(status),
      track: () => events.push("track"),
    });
    await applyDesktopOpenCircuit({
      locale: () => "en",
      binding: () => null,
      canMutate: () => true,
      getDesktopBridge: () => ({
        openFile: async () => ({ name: "x.json", data: "{}" }),
      }),
      restoreSnapshot: () => events.push("restore"),
      refresh: () => events.push("refresh"),
      setStatus: (status) => events.push(status),
      track: () => events.push("track"),
    });
    expect(events).toEqual([]);
  });

  it("reports a canceled desktop open", async () => {
    const statuses: string[] = [];
    await applyDesktopOpenCircuit({
      locale: () => "en",
      binding: () => testBinding,
      canMutate: () => true,
      getDesktopBridge: () => ({
        openFile: async () => null,
      }),
      restoreSnapshot: () => undefined,
      refresh: () => undefined,
      setStatus: (status) => statuses.push(status),
      track: () => undefined,
    });
    expect(statuses).toEqual([t("status.openCanceled", "en")]);
  });

  it("restores an imported circuit snapshot from a desktop file", async () => {
    const snaps: Array<{ binding: CircuitBinding; snap: StudioImportedCircuitSnapshot }> = [];
    const events: string[] = [];
    const tracks: Array<{ type: string; kind: string }> = [];
    const fileData = {
      components: [{ typeId: "C-NOT", x: 4, y: 8 }],
      wires: [{ points: [0, 0, 1, 0] }],
    };
    await applyDesktopOpenCircuit({
      locale: () => "en",
      binding: () => testBinding,
      canMutate: () => true,
      getDesktopBridge: () => ({
        openFile: async (opts) => {
          events.push(opts.accept);
          return { name: "demo.json", data: JSON.stringify(fileData) };
        },
      }),
      restoreSnapshot: (binding, snap) => {
        snaps.push({ binding, snap });
      },
      refresh: () => events.push("refresh"),
      setStatus: (status) => events.push(status),
      track: (event) => tracks.push(event),
    });
    const imported = parseCircuitFile(JSON.stringify(fileData));
    expect(snaps).toEqual([
      {
        binding: testBinding,
        snap: imported,
      },
    ]);
    expect(events).toEqual([
      "application/json,.json",
      "refresh",
      t("status.openedPath", "en").replace("{path}", "demo.json"),
    ]);
    expect(tracks).toEqual([{ type: "export", kind: "logisim-import" }]);
  });

  it("reports an invalid desktop open payload", async () => {
    const statuses: string[] = [];
    await applyDesktopOpenCircuit({
      locale: () => "en",
      binding: () => testBinding,
      canMutate: () => true,
      getDesktopBridge: () => ({
        openFile: async () => ({ name: "bad.json", data: "not-json" }),
      }),
      restoreSnapshot: () => undefined,
      refresh: () => undefined,
      setStatus: (status) => statuses.push(status),
      track: () => undefined,
    });
    expect(statuses).toEqual([t("status.openFailed", "en")]);
  });
});
