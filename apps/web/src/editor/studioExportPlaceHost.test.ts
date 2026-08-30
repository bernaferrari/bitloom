import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import { starlarkGeneratedComponents, starlarkWiresFromPoints } from "./studioCircuitExport";
import {
  applyExportBlif,
  applyExportStarlark,
  applyExportSvg,
  applyRunStarlarkSource,
} from "./studioExportPlaceHost";
import { generatedPlacementCommand } from "./workspace/generatedPlacement";

describe("studio export place host", () => {
  it("copies an empty Starlark binding comment", async () => {
    const clips: string[] = [];
    const statuses: string[] = [];
    const tracks: Array<{ type: string; kind: string }> = [];
    await applyExportStarlark({
      locale: () => "en",
      binding: () => null,
      listComponents: () => [{ typeId: "C-NOT", x: 0, y: 0 }],
      listWires: () => [],
      writeClipboard: async (text) => {
        clips.push(text);
      },
      setStatus: (status) => statuses.push(status),
      track: (event) => tracks.push(event),
    });
    expect(clips).toEqual(['comment("empty")\n']);
    expect(statuses).toEqual([t("status.starlarkCopied", "en")]);
    expect(tracks).toEqual([{ type: "export", kind: "verilog" }]);
  });

  it("writes generated placement from a Starlark run", async () => {
    const events: string[] = [];
    const commands: unknown[] = [];
    const components = [{ id: "c1", typeId: "C-NOT", x: 4, y: 8 }];
    const wires = [{ points: [0, 0, 10, 0] }];
    await applyRunStarlarkSource(
      {
        locale: () => "en",
        binding: () => ({}),
        role: () => "owner",
        canMutate: () => true,
        setStatus: (status) => events.push(status),
        evaluateStarlark: async () => ({ circuit: { components, wires } }),
        dispatchGenerated: (command) => commands.push(command),
        refresh: () => events.push("refresh"),
        fitCircuitToView: () => events.push("fit"),
        runSim: () => events.push("sim"),
      },
      'place("C-NOT", 4, 8)',
      "inverter",
    );
    expect(commands).toEqual([
      generatedPlacementCommand(
        {
          components: starlarkGeneratedComponents(components),
          wires: starlarkWiresFromPoints(wires),
        },
        { origin: "starlark-generator" },
      ),
    ]);
    expect(events).toContain("refresh");
    expect(events).toContain("fit");
    expect(events).toContain(
      t("status.starlarkResult", "en")
        .replace("{label}", "inverter")
        .replace("{parts}", "1")
        .replace("{wires}", "1"),
    );
    await Promise.resolve();
    expect(events).toContain("sim");
  });

  it("does not run Starlark without a mutable binding", async () => {
    const events: string[] = [];
    await applyRunStarlarkSource(
      {
        locale: () => "en",
        binding: () => null,
        role: () => "owner",
        canMutate: () => true,
        setStatus: (status) => events.push(status),
        evaluateStarlark: async () => {
          events.push("eval");
          return { circuit: { components: [], wires: [] } };
        },
        dispatchGenerated: () => events.push("dispatch"),
        refresh: () => events.push("refresh"),
        fitCircuitToView: () => events.push("fit"),
        runSim: () => events.push("sim"),
      },
      "place()",
    );
    expect(events).toEqual([]);
  });

  it("copies sanitized BLIF and tracks the export", async () => {
    const clips: string[] = [];
    const statuses: string[] = [];
    const tracks: Array<{ type: string; kind: string }> = [];
    applyExportBlif({
      locale: () => "en",
      circuitName: "My Circuit!",
      buildNetlist: () => ({ gates: 1 }),
      netlistToBlif: (name, nl) => `blif:${name}:${nl && typeof nl === "object" ? "ok" : "no"}`,
      writeClipboard: async (text) => {
        clips.push(text);
      },
      setStatus: (status) => statuses.push(status),
      track: (event) => tracks.push(event),
    });
    await Promise.resolve();
    expect(clips).toEqual(["blif:My_Circuit_:ok"]);
    expect(statuses).toEqual([t("status.blifCopied", "en")]);
    expect(tracks).toEqual([{ type: "export", kind: "vhdl" }]);
  });

  it("skips BLIF when the netlist is missing", () => {
    const clips: string[] = [];
    applyExportBlif({
      locale: () => "en",
      circuitName: "main",
      buildNetlist: () => null,
      netlistToBlif: () => "nope",
      writeClipboard: async (text) => {
        clips.push(text);
      },
      setStatus: () => undefined,
      track: () => undefined,
    });
    expect(clips).toEqual([]);
  });

  it("downloads an SVG string with the project stem", async () => {
    const downloads: Array<{ blob: Blob; name: string }> = [];
    const statuses: string[] = [];
    const tracks: Array<{ type: string; kind: string }> = [];
    applyExportSvg({
      locale: () => "en",
      projectName: "My Circuit",
      rendererScene: () => ({
        components: [
          { id: "c1", typeId: "C-NOT", x: 0, y: 0, width: 40, height: 24, label: "NOT" },
        ],
        wires: [
          {
            id: "w1",
            points: [
              { x: 0, y: 12 },
              { x: 40, y: 12 },
            ],
          },
        ],
        gridSize: 8,
      }),
      downloadBlob: (blob, name) => {
        downloads.push({ blob, name });
      },
      setStatus: (status) => statuses.push(status),
      track: (event) => tracks.push(event),
    });
    expect(downloads).toHaveLength(1);
    expect(downloads[0]!.name).toBe("my-circuit.svg");
    expect(downloads[0]!.blob.type).toBe("image/svg+xml;charset=utf-8");
    expect(await downloads[0]!.blob.text()).toContain("<svg");
    expect(statuses).toEqual([t("status.svgDownloaded", "en")]);
    expect(tracks).toEqual([{ type: "export", kind: "png" }]);
  });
});
