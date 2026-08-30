import { describe, expect, it } from "vitest";
import { createCircuitDoc, type CircuitBinding } from "@signal-foundry/collab";
import { uiText as t } from "../lib/i18n";
import {
  circuitFileDocument,
  circuitPartsSnapshot,
  importedCircuitSnapshot,
} from "./studioCircuitExport";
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
    expect(statuses).toEqual([]);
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
    await applyCopyRemixJson(ports);
    expect(clips).toEqual([]);
    expect(statuses).toEqual([]);
    expect(tracks).toEqual([]);
  });

  it("copies remix JSON parts and tracks the export", async () => {
    const { clips, statuses, tracks, ports } = remixPorts();
    await applyCopyRemixJson(ports);
    expect(clips).toEqual([
      JSON.stringify(
        { name: "My Circuit", circuit: "main", ...circuitPartsSnapshot(parts, wires) },
        null,
        2,
      ),
    ]);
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
    expect(saved).toEqual([
      {
        name: "my-circuit.json",
        data: JSON.stringify(circuitFileDocument("My Circuit", "main", parts, wires), null, 2),
        mime: "application/json",
      },
    ]);
    expect(statuses).toEqual([t("status.savedFile", "en").replace("{name}", "my-circuit.json")]);
    expect(tracks).toEqual([{ type: "export", kind: "remix" }]);
  });

  it("does not open a circuit without a bridge or binding", async () => {
    const events: string[] = [];
    await applyDesktopOpenCircuit({
      locale: () => "en",
      binding: () => testBinding,
      getDesktopBridge: () => null,
      restoreSnapshot: () => events.push("restore"),
      refresh: () => events.push("refresh"),
      setStatus: (status) => events.push(status),
      track: () => events.push("track"),
    });
    await applyDesktopOpenCircuit({
      locale: () => "en",
      binding: () => null,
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
    const imported = importedCircuitSnapshot(fileData);
    expect(snaps).toEqual([
      {
        binding: testBinding,
        snap: {
          components: imported.components.map((component) => ({ ...component, id: component.id })),
          wires: imported.wires,
        },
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
