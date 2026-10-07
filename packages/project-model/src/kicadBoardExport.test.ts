import { describe, expect, it } from "vitest";
import {
  createBoardCrossingExample,
  deriveBoardGeometry,
  exportKiCadBoard,
  inspectBoard,
  validateBoard,
} from "./index";
import type { BoardDocument, BoardPoint, KiCadBoardExportResult } from "./index";

type SExpression = (string | number | SExpression)[];
function parse(content: string): SExpression {
  const tokens = content.match(/"(?:\\.|[^"\\])*"|[()]|[^\s()]+/g)!;
  let cursor = 0;
  const list = (): SExpression => {
    expect(tokens[cursor++]).toBe("(");
    const result: SExpression = [];
    while (tokens[cursor] !== ")") {
      const token = tokens[cursor]!;
      if (token === "(") result.push(list());
      else {
        cursor++;
        result.push(
          token.startsWith('"')
            ? (JSON.parse(token) as string)
            : /^-?\d+(\.\d+)?$/.test(token)
              ? Number(token)
              : token,
        );
      }
      if (cursor >= tokens.length) throw new Error("Unclosed expression");
    }
    cursor++;
    return result;
  };
  const result = list();
  expect(cursor).toBe(tokens.length);
  return result;
}
function children(item: SExpression, name: string): SExpression[] {
  return item.filter((part): part is SExpression => Array.isArray(part) && part[0] === name);
}
function child(item: SExpression, name: string): SExpression {
  return children(item, name)[0]!;
}
function text(item: SExpression, name: string): string {
  return child(item, name)[1] as string;
}
function point(item: SExpression, name: string): BoardPoint {
  const value = child(item, name);
  return { x: Number(value[1]), y: Number(value[2]) };
}
function success(board: unknown): Extract<KiCadBoardExportResult, { ok: true }> {
  const result = exportKiCadBoard(board);
  expect(result.ok, JSON.stringify(result.diagnostics)).toBe(true);
  if (!result.ok) throw new Error("Expected export");
  return result;
}
function failure(board: unknown, code: string): void {
  const result = exportKiCadBoard(board);
  expect(result.ok).toBe(false);
  expect(result.diagnostics).toContainEqual(expect.objectContaining({ code, severity: "error" }));
  expect(result).not.toHaveProperty("content");
  expect(result).not.toHaveProperty("files");
}

/** Decode the exported physical objects, not the embedded source metadata, into the independent inspector. */
function copperBoard(source: BoardDocument, document: SExpression): BoardDocument {
  const copper = source.stackup.filter((layer) => layer.kind === "copper");
  const layerIds = new Map(
    children(document, "layers")[0]!
      .filter(Array.isArray)
      .slice(0, copper.length)
      .map((layer, index) => [(layer as SExpression)[1], copper[index]!.id]),
  );
  const nets = children(document, "net")
    .filter((net) => net[1] !== 0)
    .map((net) => ({
      id: String(net[1]),
      name: net[2] as string,
      pins: [] as { deviceId: string; packagePin: string }[],
    }));
  const footprints = children(document, "footprint").map((footprint) => {
    const reference = children(footprint, "property").find(
      (property) => property[1] === "Reference",
    )![2] as string;
    return {
      id: reference,
      name: text(footprint, "descr"),
      pads: children(footprint, "pad").map((pad, index) => {
        if (child(pad, "net"))
          nets
            .find((net) => net.id === String(child(pad, "net")[1]))!
            .pins.push({ deviceId: reference, packagePin: pad[1] as string });
        const layerNames = child(pad, "layers").slice(1);
        return {
          id: `${reference}:${index}`,
          packagePin: pad[1] as string,
          positionMm: point(pad, "at"),
          sizeMm: point(pad, "size"),
          shape: pad[3] as "circle" | "rect",
          copperLayerIds: layerNames.includes("*.Cu")
            ? copper.map((layer) => layer.id)
            : layerNames.map((layer) => layerIds.get(layer)!),
          ...(child(pad, "drill") ? { drillDiameterMm: Number(child(pad, "drill")[1]) } : {}),
        };
      }),
    };
  });
  return {
    ...source,
    footprints,
    devices: children(document, "footprint").map((footprint) => {
      const reference = children(footprint, "property").find(
        (property) => property[1] === "Reference",
      )![2] as string;
      return {
        id: reference,
        reference,
        footprintId: reference,
        positionMm: point(footprint, "at"),
        rotationDeg: -Number(child(footprint, "at")[3]),
        side: "top",
        pinBindings: [],
      };
    }),
    nets,
    tracks: children(document, "segment").map((segment, index) => ({
      id: `segment-${index}`,
      netId: String(child(segment, "net")[1]),
      copperLayerId: layerIds.get(text(segment, "layer"))!,
      pointsMm: [point(segment, "start"), point(segment, "end")],
      widthMm: Number(child(segment, "width")[1]),
      locked: child(segment, "locked")?.[1] === "yes",
    })),
    vias: children(document, "via").map((via, index) => ({
      id: `via-${index}`,
      netId: String(child(via, "net")[1]),
      positionMm: point(via, "at"),
      startCopperLayerId: layerIds.get(child(via, "layers")[1])!,
      endCopperLayerId: layerIds.get(child(via, "layers")[2])!,
      drillDiameterMm: Number(child(via, "drill")[1]),
      padDiameterMm: Number(child(via, "size")[1]),
      locked: child(via, "locked")?.[1] === "yes",
    })),
  };
}

function fourLayerBoard(): BoardDocument {
  const board = createBoardCrossingExample();
  return {
    ...board,
    stackup: [
      board.stackup[0]!,
      { ...board.stackup[1]!, thicknessMm: 0.45 },
      { id: "inner-1", name: "Ground copper", kind: "copper", thicknessMm: 0.035 },
      { id: "core-2", name: "Core 2", kind: "dielectric", material: "FR-4", thicknessMm: 0.45 },
      { id: "inner-2", name: "Power copper", kind: "copper", thicknessMm: 0.035 },
      { id: "core-3", name: "Core 3", kind: "dielectric", material: "FR-4", thicknessMm: 0.45 },
      board.stackup[2]!,
    ],
    footprints: board.footprints.map((footprint) => ({
      ...footprint,
      pads: footprint.pads.map((pad) => ({
        ...pad,
        copperLayerIds: ["top", "inner-1", "inner-2", "bottom"],
      })),
    })),
  };
}

describe("faithful native KiCad board export", () => {
  it("transfers the crossing with original copper, named nets, drills, thickness and rule companions", () => {
    const board = createBoardCrossingExample();
    const before = JSON.stringify(board);
    const result = success(board);
    expect(result.files.map((file) => [file.fileName, file.kind])).toEqual([
      ["Two-signals-one-crossing.kicad_pcb", "board"],
      ["Two-signals-one-crossing.kicad_pro", "project"],
      ["Two-signals-one-crossing.kicad_dru", "rules"],
    ]);
    const document = parse(result.content);
    expect(document[0]).toBe("kicad_pcb");
    expect(child(document, "version")[1]).toBe(20241229);
    expect(child(child(document, "general"), "thickness")[1]).toBe(1.6);
    expect(result.report).toMatchObject({
      deviceCount: 4,
      padCount: 4,
      netCount: 2,
      trackSegmentCount: 4,
      viaCount: 2,
    });
    expect(result.report.copperLayers.map((layer) => layer.kicadName)).toEqual(["F.Cu", "B.Cu"]);
    expect(result.report.issues).toEqual([]);
    expect(
      children(document, "footprint").every((footprint) =>
        /^Embedded_[0-9a-f]{32}$/.test(footprint[1] as string),
      ),
    ).toBe(true);
    expect(
      children(document, "footprint").every((footprint) => !(footprint[1] as string).includes(":")),
    ).toBe(true);
    const exported = copperBoard(board, document);
    expect(validateBoard(exported).ok).toBe(true);
    expect(inspectBoard(exported).issues).toEqual([]);
    expect(
      inspectBoard(exported).connectivity.map((net) => [
        net.connected,
        net.islands.length,
        net.islands[0]!.pins.length,
      ]),
    ).toEqual([
      [true, 1, 2],
      [true, 1, 2],
    ]);
    expect(
      children(document, "segment").filter((track) => text(track, "layer") === "B.Cu"),
    ).toHaveLength(1);
    expect(
      children(document, "via").every(
        (via) => child(via, "drill")[1] === 0.3 && child(via, "size")[1] === 0.8,
      ),
    ).toBe(true);
    expect(result.files[2]!.content).toContain("(constraint clearance (min 0.2mm))");
    expect(result.files[2]!.content).toContain("(constraint edge_clearance (min 0.3mm))");
    expect(result.files[2]!.content).toContain("(constraint track_width (min 0.25mm))");
    expect(JSON.parse(result.files[1]!.content).board.design_settings.rules).toEqual({
      min_clearance: 0.2,
      min_copper_edge_clearance: 0.3,
      min_track_width: 0.25,
    });
    expect(JSON.stringify(board)).toBe(before);
  });

  it.each([0, 90, 180, 270, 37.125])(
    "preserves asymmetric bottom pad locations and rectangular rotation at %s degrees",
    (rotationDeg) => {
      const base = createBoardCrossingExample();
      const board: BoardDocument = {
        ...base,
        tracks: [],
        vias: [],
        footprints: [
          {
            id: "asymmetric",
            name: "Asymmetric package",
            pads: [
              {
                id: "left",
                packagePin: "A",
                positionMm: { x: 2, y: 1 },
                sizeMm: { x: 1.5, y: 0.5 },
                shape: "rect",
                copperLayerIds: ["top"],
              },
              {
                id: "right",
                packagePin: "B",
                positionMm: { x: -1, y: 3 },
                sizeMm: { x: 0.6, y: 0.6 },
                shape: "circle",
                copperLayerIds: ["bottom"],
              },
            ],
          },
        ],
        devices: [{ ...base.devices[0]!, footprintId: "asymmetric", side: "bottom", rotationDeg }],
        nets: [
          {
            id: "n",
            name: "Signal",
            pins: [
              { deviceId: "west", packagePin: "A" },
              { deviceId: "west", packagePin: "B" },
            ],
          },
        ],
      };
      const result = success(board);
      const document = parse(result.content);
      const fp = child(document, "footprint");
      expect(text(fp, "layer")).toBe("B.Cu");
      expect(
        children(fp, "pad").map((pad) => [pad[1], point(pad, "at"), child(pad, "layers").slice(1)]),
      ).toEqual([
        ["A", { x: -2, y: 1 }, ["B.Cu"]],
        ["B", { x: 1, y: 3 }, ["F.Cu"]],
      ]);
      const exported = deriveBoardGeometry(copperBoard(board, document));
      const original = deriveBoardGeometry(board);
      original.pads.forEach((pad, index) => {
        expect(exported.pads[index]!.positionMm.x).toBeCloseTo(pad.positionMm.x, 7);
        expect(exported.pads[index]!.positionMm.y).toBeCloseTo(pad.positionMm.y, 7);
        expect(exported.pads[index]!.copperLayerIds).toEqual(pad.copperLayerIds);
        expect(exported.pads[index]!.sizeMm).toEqual(pad.sizeMm);
        expect(Number(child(children(fp, "pad")[index]!, "at")[3]) % 360).toBeCloseTo(
          (360 - rotationDeg) % 360,
        );
      });
    },
  );

  it("transfers through, blind and buried via spans without extending copper", () => {
    const board = fourLayerBoard();
    const changed: BoardDocument = {
      ...board,
      vias: [
        board.vias[0]!,
        { ...board.vias[0]!, id: "blind", endCopperLayerId: "inner-1", locked: true },
        {
          ...board.vias[0]!,
          id: "buried",
          startCopperLayerId: "inner-2",
          endCopperLayerId: "inner-1",
        },
      ],
    };
    const result = success(changed);
    const document = parse(result.content);
    const vias = children(document, "via");
    expect(vias.map((via) => [via[1] === "blind", child(via, "layers").slice(1)])).toEqual([
      [true, ["F.Cu", "In1.Cu"]],
      [true, ["In1.Cu", "In2.Cu"]],
      [false, ["F.Cu", "B.Cu"]],
    ]);
    expect(children(child(document, "setup"), "stackup")[0]!.filter(Array.isArray)).toHaveLength(7);
    expect(child(vias[0]!, "locked")[1]).toBe("yes");
    const exported = deriveBoardGeometry(copperBoard(changed, document));
    expect(exported.vias.map((via) => via.copperLayerIds)).toEqual([
      ["top", "inner-1"],
      ["inner-1", "inner-2"],
      ["top", "inner-1", "inner-2", "bottom"],
    ]);
  });

  it("keeps every concave outline edge, including the implicitly closed final segment", () => {
    const base = createBoardCrossingExample();
    const outlineMm = [
      { x: 0, y: 0 },
      { x: 40, y: 0 },
      { x: 40, y: 28 },
      { x: 25, y: 28 },
      { x: 25, y: 20 },
      { x: 10, y: 20 },
      { x: 10, y: 28 },
      { x: 0, y: 28 },
    ];
    const result = success({ ...base, outlineMm });
    const edges = children(parse(result.content), "gr_line");
    expect(edges).toHaveLength(outlineMm.length);
    expect(edges.map((edge) => [point(edge, "start"), point(edge, "end")])).toEqual(
      outlineMm.map((start, index) => [start, outlineMm[(index + 1) % outlineMm.length]]),
    );
  });

  it("preserves UTF-8 and escaped text while preventing filename traversal", () => {
    const base = createBoardCrossingExample();
    const name = '../Circuito "ação"\\GPU\n日本語';
    const board = {
      ...base,
      name,
      nets: base.nets.map((net, index) =>
        index ? net : { ...net, name: 'Sinal "alto"\\baixo\nΩ' },
      ),
    };
    const result = success(board);
    const document = parse(result.content);
    expect(text(child(document, "title_block"), "title")).toBe(name);
    expect(children(document, "net")[1]![2]).toBe(board.nets[0]!.name);
    expect(result.files.every((file) => !/[\\/.]{2}|[\\/]/.test(file.fileName))).toBe(true);
    expect(JSON.parse(children(document, "property")[0]![2] as string).name).toBe(name);
  });

  it.each(["CON", "prn", "AUX", "nul", "COM1", "LPT9"])(
    "uses portable filenames for reserved device name %s",
    (name) => {
      const result = success({ ...createBoardCrossingExample(), name });
      expect(result.files.map((file) => file.fileName)).toEqual([
        `board-${name}.kicad_pcb`,
        `board-${name}.kicad_pro`,
        `board-${name}.kicad_dru`,
      ]);
      expect(text(child(parse(result.content), "title_block"), "title")).toBe(name);
    },
  );

  it("uses stable unique identifiers and preserves multipart routes, locks and unassigned pads", () => {
    const base = createBoardCrossingExample();
    const board = {
      ...base,
      nets: base.nets.map((net, index) => (index ? net : { ...net, pins: net.pins.slice(1) })),
      tracks: base.tracks.map((track, index) =>
        index
          ? track
          : {
              ...track,
              locked: true,
              pointsMm: [
                { x: 4, y: 14 },
                { x: 8, y: 14 },
                { x: 16, y: 14 },
              ],
            },
      ),
    };
    const first = success(board);
    const second = success({
      ...board,
      devices: [...board.devices].reverse(),
      tracks: [...board.tracks].reverse(),
      vias: [...board.vias].reverse(),
      nets: [...board.nets].reverse(),
    });
    expect(first.files).toEqual(second.files);
    const document = parse(first.content);
    expect(children(document, "segment")).toHaveLength(5);
    expect(children(document, "segment").filter((track) => child(track, "locked"))).toHaveLength(2);
    const west = children(document, "footprint").find((fp) =>
      children(fp, "property").some(
        (property) => property[1] === "Reference" && property[2] === "J1",
      ),
    )!;
    expect(child(child(west, "pad"), "net")).toBeUndefined();
    const uuids = [...first.content.matchAll(/\(uuid ([0-9a-f-]+)\)/g)].map((match) => match[1]);
    expect(new Set(uuids).size).toBe(uuids.length);
    expect(
      uuids.every((uuid) =>
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-a[0-9a-f]{3}-[0-9a-f]{12}$/.test(uuid!),
      ),
    ).toBe(true);
    expect(first.content).not.toMatch(/\b(?:NaN|Infinity|undefined)\b/);
  });

  it("reports unresolved copper as an editable export rather than repairing or claiming readiness", () => {
    const board = createBoardCrossingExample();
    const changed = { ...board, vias: [] };
    const result = success(changed);
    expect(result.report.connectivity[0]!.connected).toBe(false);
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({ code: "source-inspection", severity: "warning" }),
    );
    expect(children(parse(result.content), "via")).toEqual([]);
    expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toContain("no-3d-models");
    expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "no-mask-paste-model",
    );
  });

  it("keeps existing logical bindings and body envelopes as metadata without inventing a schematic path", () => {
    const base = createBoardCrossingExample();
    const board = {
      ...base,
      devices: base.devices.map((device, index) =>
        index
          ? device
          : {
              ...device,
              pinBindings: [
                {
                  circuitId: "core",
                  componentId: "gpu-out",
                  portId: "data",
                  packagePin: "1",
                  bit: 7,
                },
              ],
            },
      ),
    };
    const result = success(board);
    const original = JSON.parse(
      children(parse(result.content), "property")[0]![2] as string,
    ) as BoardDocument;
    expect(original.devices.find((device) => device.id === "west")!.pinBindings).toEqual(
      board.devices[0]!.pinBindings,
    );
    expect(original.devices.find((device) => device.id === "west")!.body).toEqual(
      board.devices[0]!.body,
    );
    expect(result.report.logicalBindingCount).toBe(1);
    expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "logical-binding-metadata",
    );
    expect(result.content).not.toContain("(model ");
    expect(result.content).not.toContain("(path ");
  });

  it.each([
    null,
    [],
    {},
    { ...createBoardCrossingExample(), footprints: [null] },
    { ...createBoardCrossingExample(), rules: null },
    {
      ...createBoardCrossingExample(),
      tracks: [{ ...createBoardCrossingExample().tracks[0], widthMm: NaN }],
    },
  ])("blocks invalid source input without throwing (%j)", (input) => {
    expect(() => exportKiCadBoard(input)).not.toThrow();
    failure(input, "invalid-board");
  });

  it("blocks incompatible layer count and pad spans instead of adding layers or extending drills", () => {
    const board = fourLayerBoard();
    failure(
      {
        ...board,
        stackup: board.stackup.slice(0, 5),
        footprints: [],
        devices: [],
        nets: [],
        tracks: [],
        vias: [],
      },
      "unsupported-layer-count",
    );
    failure(
      {
        ...board,
        footprints: board.footprints.map((footprint) => ({
          ...footprint,
          pads: footprint.pads.map((pad) => ({ ...pad, copperLayerIds: ["top", "inner-1"] })),
        })),
      },
      "unsupported-pad-span",
    );
    failure(
      {
        ...board,
        footprints: board.footprints.map((footprint) => ({
          ...footprint,
          pads: footprint.pads.map(({ drillDiameterMm: _drill, ...pad }) => ({
            ...pad,
            copperLayerIds: ["inner-1"],
          })),
        })),
      },
      "unsupported-smd-layer",
    );
  });

  it("blocks duplicate net names and invalid reference ownership rather than merging electrical intent", () => {
    const base = createBoardCrossingExample();
    failure(
      { ...base, nets: base.nets.map((net) => ({ ...net, name: "same" })) },
      "duplicate-net-name",
    );
    failure(
      { ...base, devices: base.devices.map((device) => ({ ...device, reference: "U1" })) },
      "invalid-board",
    );
    failure({ ...base, tracks: [{ ...base.tracks[0]!, netId: "missing" }] }, "invalid-board");
  });

  it("rejects unrepresentable precision/ranges/control text and future rules with useful paths", () => {
    const board = createBoardCrossingExample();
    failure(
      { ...board, rules: { ...board.rules, clearanceMm: 0.2000001 } },
      "unsupported-precision",
    );
    failure({ ...board, rules: { ...board.rules, edgeClearanceMm: 26 } }, "unsupported-range");
    failure({ ...board, rules: { ...board.rules, impedanceOhm: 50 } }, "invalid-board");
    failure({ ...board, name: "GPU\u0000Board" }, "unsupported-string");
    failure(
      { ...board, devices: board.devices.map((device) => ({ ...device, rotationDeg: 1e18 })) },
      "unsupported-range",
    );
    failure(
      {
        ...board,
        devices: board.devices.map((device, index) =>
          index ? device : { ...device, positionMm: { x: 2148, y: 0 } },
        ),
      },
      "unsupported-range",
    );
  });

  it("rejects extra electrical or manufacturing intent, including cyclic metadata, without dropping it or throwing", () => {
    const board = createBoardCrossingExample();
    const cyclic: Record<string, unknown> = {};
    cyclic.self = cyclic;
    const examples = [
      { ...board, zones: [{ copperLayerId: "top", netId: "east-west" }] },
      { ...board, metadata: cyclic },
      {
        ...board,
        stackup: board.stackup.map((layer) =>
          layer.kind === "dielectric" ? { ...layer, epsilonR: 4.2 } : layer,
        ),
      },
      {
        ...board,
        footprints: board.footprints.map((footprint) => ({
          ...footprint,
          pads: footprint.pads.map((pad) => ({ ...pad, solderMaskExpansionMm: 0.05 })),
        })),
      },
    ];
    for (const input of examples) {
      expect(() => exportKiCadBoard(input)).not.toThrow();
      failure(input, "invalid-board");
    }
    const result = exportKiCadBoard(examples[0]);
    expect(result.diagnostics[0]!.path).toBe("zones");
  });

  it("rejects transformed pads and rotated copper extents that overflow despite legal local coordinates", () => {
    const board = createBoardCrossingExample();
    const atLimit: BoardDocument = {
      ...board,
      devices: [{ ...board.devices[0]!, positionMm: { x: 2147, y: 0 } }],
      nets: [],
      tracks: [],
      vias: [],
      footprints: [
        {
          ...board.footprints[0]!,
          pads: [{ ...board.footprints[0]!.pads[0]!, positionMm: { x: 2, y: 0 } }],
        },
      ],
    };
    expect(validateBoard(atLimit).ok).toBe(true);
    failure(atLimit, "unsupported-range");
    const rotated: BoardDocument = {
      ...atLimit,
      devices: [{ ...atLimit.devices[0]!, rotationDeg: 37.125 }],
      footprints: [
        {
          ...atLimit.footprints[0]!,
          pads: [
            {
              ...atLimit.footprints[0]!.pads[0]!,
              positionMm: { x: 0, y: 0 },
              shape: "rect",
              sizeMm: { x: 2, y: 1.8 },
            },
          ],
        },
      ],
    };
    expect(validateBoard(rotated).ok).toBe(true);
    failure(rotated, "unsupported-range");
    // Irrational projections are legal and rounded by KiCad; moving in range requires no flattening.
    success({ ...rotated, devices: [{ ...rotated.devices[0]!, positionMm: { x: 2100, y: 0 } }] });
  });

  it("rejects overflowing summed thickness, track width and via annulus without clipping geometry", () => {
    const board = createBoardCrossingExample();
    const thick = {
      ...board,
      stackup: board.stackup.map((layer) => ({ ...layer, thicknessMm: 1000 })),
    };
    expect(validateBoard(thick).ok).toBe(true);
    failure(thick, "unsupported-range");
    failure(
      {
        ...board,
        tracks: [
          {
            ...board.tracks[0]!,
            pointsMm: [
              { x: 2147.4, y: 14 },
              { x: 2147, y: 14 },
            ],
            widthMm: 0.5,
          },
        ],
      },
      "unsupported-range",
    );
    failure(
      { ...board, vias: [{ ...board.vias[0]!, positionMm: { x: 2147.4, y: 14 } }] },
      "unsupported-range",
    );
  });
});
