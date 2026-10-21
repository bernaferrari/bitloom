#!/usr/bin/env bun
/** Optional native reference gate. Generate fixtures: bun run scripts/check-kicad-board-exchange.mts --out DIR.
 * Validate them: add --cli PATH_TO_KICAD_CLI --python PATH_TO_PYTHON_WITH_PCBNEW. */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { spawnSync } from "node:child_process";
import {
  createBoardCrossingExample,
  deriveBoardGeometry,
  exportKiCadBoard,
  inspectBoard,
  type BoardDocument,
} from "../packages/project-model/src/index.ts";
import { realizeNand } from "../apps/forge/src/model/nandPackage.ts";

type Fixture = {
  name: string;
  board: BoardDocument;
  drc: "connected" | "unrouted" | "short" | "rules" | "parse";
  tighterRule?: boolean;
};
const crossing = createBoardCrossingExample();
const copper = crossing.stackup.filter((layer) => layer.kind === "copper");
const rotations = [0, 90, 180, 270, 37.125];
const bottom: BoardDocument = {
  ...crossing,
  id: "bottom-rotations",
  name: 'Bottom Ω "pads" \\ α\tβ\n漢字',
  outlineMm: [
    { x: 0, y: 0 },
    { x: 90, y: 0 },
    { x: 90, y: 40 },
    { x: 0, y: 40 },
  ],
  footprints: [
    {
      id: "asymmetric",
      name: 'Asymmetric "rectangles" \\ Ω\n漢字',
      pads: [
        {
          id: "a",
          packagePin: "1",
          positionMm: { x: 2.125, y: 1.75 },
          sizeMm: { x: 2.4, y: 1.1 },
          shape: "rect",
          copperLayerIds: ["top"],
        },
        {
          id: "b",
          packagePin: "2",
          positionMm: { x: -1.5, y: 3.25 },
          sizeMm: { x: 1.2, y: 0.7 },
          shape: "rect",
          copperLayerIds: ["top"],
        },
      ],
    },
  ],
  devices: rotations.map((rotationDeg, index) => ({
    id: `device-${index}`,
    reference: `U${index + 1}Ω`,
    footprintId: "asymmetric",
    positionMm: { x: 10 + index * 16, y: 20 },
    rotationDeg,
    side: "bottom",
    pinBindings: [
      {
        circuitId: "source-circuit",
        componentId: `gate-${index}`,
        portId: "a",
        packagePin: "1",
        unitId: "A",
        bit: index,
      },
    ],
    body: { widthMm: 6, depthMm: 8, heightMm: 1.7 },
  })),
  nets: rotations.flatMap((_, index) =>
    [1, 2].map((pin) => ({
      id: `net-${index}-${pin}`,
      name: `N${index}.${pin} "Ω" \\ path\tα\n漢字`,
      pins: [{ deviceId: `device-${index}`, packagePin: String(pin) }],
    })),
  ),
  tracks: [],
  vias: [],
};
const fourLayer: BoardDocument = {
  ...crossing,
  id: "four-layer-spans",
  name: "Four layer via spans",
  stackup: [
    copper[0]!,
    {
      id: "dielectric-1",
      name: "Prepreg 1",
      kind: "dielectric",
      thicknessMm: 0.2,
      material: "FR-4",
    },
    { id: "inner-1", name: "Inner α", kind: "copper", thicknessMm: 0.017 },
    { id: "dielectric-2", name: "Core", kind: "dielectric", thicknessMm: 1.096, material: "FR-4" },
    { id: "inner-2", name: "Inner β", kind: "copper", thicknessMm: 0.017 },
    {
      id: "dielectric-3",
      name: "Prepreg 2",
      kind: "dielectric",
      thicknessMm: 0.2,
      material: "FR-4",
    },
    copper[1]!,
  ],
  footprints: crossing.footprints.map((footprint) => ({
    ...footprint,
    pads: footprint.pads.map((pad) => ({
      ...pad,
      copperLayerIds: ["top", "inner-1", "inner-2", "bottom"],
    })),
  })),
  tracks: ["top", "inner-1", "inner-2", "bottom"].map((copperLayerId, index) => ({
    id: `layer-track-${index}`,
    netId: "east-west",
    copperLayerId,
    pointsMm: [
      { x: 6, y: 7 + index * 3 },
      { x: 12, y: 7 + index * 3 },
      { x: 14.25, y: 8.125 + index * 3 },
    ],
    widthMm: 0.3 + index * 0.05,
    locked: index === 2,
  })),
  vias: [
    {
      id: "through",
      positionMm: { x: 8, y: 22 },
      startCopperLayerId: "top",
      endCopperLayerId: "bottom",
    },
    {
      id: "blind-top",
      positionMm: { x: 14, y: 22 },
      startCopperLayerId: "inner-1",
      endCopperLayerId: "top",
    },
    {
      id: "buried",
      positionMm: { x: 26, y: 22 },
      startCopperLayerId: "inner-2",
      endCopperLayerId: "inner-1",
    },
    {
      id: "blind-bottom",
      positionMm: { x: 32, y: 22 },
      startCopperLayerId: "inner-2",
      endCopperLayerId: "bottom",
    },
  ].map((via, index) => ({
    ...via,
    netId: "east-west",
    drillDiameterMm: 0.25 + index * 0.025,
    padDiameterMm: 0.7 + index * 0.05,
    locked: index === 1,
  })),
};
const nand = realizeNand({ id: "nand-reference", name: "NAND package", main: "main", updatedAt: 0,
  circuits: { main: { id: "main", name: "Main", notes: [], wires: [], parts: [
    { id: "gate", kind: "nand", props: {}, rot: 0, x: 0, y: 0 },
  ] } } }, "main", "gate");
if (!nand) throw new Error("The logical NAND package mapping failed its source validation");
const fixtures: Fixture[] = [
  { name: "forge-nand-package", board: nand.board, drc: "connected" },
  { name: "crossing", board: crossing, drc: "connected" },
  { name: "bottom-rotations", board: bottom, drc: "parse" },
  { name: "four-layer-spans", board: fourLayer, drc: "parse" },
  {
    name: "unrouted-control",
    board: {
      ...crossing,
      id: "unrouted-control",
      name: "Unrouted control",
      tracks: crossing.tracks.filter((track) => track.id !== "underpass"),
    },
    drc: "unrouted",
  },
  {
    name: "short-control",
    board: {
      ...crossing,
      id: "short-control",
      name: "Short control",
      tracks: crossing.tracks.map((track) =>
        track.id === "underpass" ? { ...track, copperLayerId: "top" } : track,
      ),
    },
    drc: "short",
  },
  {
    name: "tight-rule-control",
    board: { ...crossing, id: "tight-rule-control", name: "Tight rule control" },
    drc: "rules",
    tighterRule: true,
  },
];

const { values } = parseArgs({
  options: { cli: { type: "string" }, python: { type: "string" }, out: { type: "string" } },
  strict: true,
});
const out = resolve(values.out ?? ".local/kicad-board-reference");
mkdirSync(out, { recursive: true });
const configHome = join(out, "kicad-config");
mkdirSync(configHome, { recursive: true });
const manifest = {
  schema: "signal-foundry-kicad-native-reference-v1",
  fixtures: fixtures.map((fixture) => {
    const exported = exportKiCadBoard(fixture.board);
    if (!exported.ok) throw new Error(`${fixture.name}: ${JSON.stringify(exported.diagnostics)}`);
    const folder = join(out, fixture.name);
    mkdirSync(folder, { recursive: true });
    for (const file of exported.files) writeFileSync(join(folder, file.fileName), file.content);
    const sourceFile = join(folder, "source.json");
    const expectedFile = join(folder, "expected-geometry.json");
    writeFileSync(sourceFile, `${JSON.stringify(fixture.board, null, 2)}\n`);
    writeFileSync(expectedFile, `${JSON.stringify(deriveBoardGeometry(fixture.board), null, 2)}\n`);
    const file = (kind: "board" | "project" | "rules") =>
      join(folder, exported.files.find((item) => item.kind === kind)!.fileName);
    if (fixture.tighterRule)
      writeFileSync(
        file("rules"),
        '(version 1)\n(rule "Independent tighter width control" (constraint track_width (min 0.6mm)))\n',
      );
    return {
      name: fixture.name,
      boardFile: file("board"),
      projectFile: file("project"),
      rulesFile: file("rules"),
      sourceFile,
      expectedFile,
      drc: fixture.drc,
      sourceIssues: inspectBoard(fixture.board).issues.map((issue) => issue.code),
      format: exported.report.format,
      formatVersion: exported.report.formatVersion,
    };
  }),
};
const manifestPath = join(out, "manifest.json");
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

const report: Record<string, unknown> = {
  schema: manifest.schema,
  manifest: manifestPath,
  status: "generated",
  fixtureCount: manifest.fixtures.length,
};
const run = (executable: string, args: string[]) => {
  const process = spawnSync(executable, args, {
    encoding: "utf8",
    timeout: 30_000,
    maxBuffer: 4 * 1024 * 1024,
    env: { ...globalThis.process.env, KICAD_CONFIG_HOME: configHome },
  });
  if (process.error || process.signal || process.status === null)
    throw new Error(
      `${executable}: ${process.error?.message ?? process.signal ?? "no exit status"}`,
    );
  return process;
};
try {
  if (values.cli) {
    const version = run(values.cli, ["version"]);
    if (version.status !== 0)
      throw new Error(`KiCad version failed (${version.status}): ${version.stderr.trim()}`);
    report.cliVersion = version.stdout.trim();
    report.drc = manifest.fixtures.map((fixture) => {
      const output = join(dirname(fixture.boardFile), "native-drc.json");
      rmSync(output, { force: true });
      const result = run(values.cli!, [
        "pcb",
        "drc",
        "--format",
        "json",
        "--exit-code-violations",
        "--output",
        output,
        fixture.boardFile,
      ]);
      if (result.status !== 0 && result.status !== 5)
        throw new Error(
          `${fixture.name}: KiCad parse/DRC command failed (${result.status}): ${result.stderr.trim()} ${result.stdout.trim()}`,
        );
      const data = JSON.parse(readFileSync(output, "utf8")) as {
        $schema: string;
        violations: { type: string }[];
        unconnected_items: unknown[];
        included_severities: string[];
        ignored_checks: { key: string }[];
        kicad_version: string;
        coordinate_units: string;
      };
      if (
        !Array.isArray(data.violations) ||
        !Array.isArray(data.unconnected_items) ||
        !Array.isArray(data.included_severities) ||
        !Array.isArray(data.ignored_checks) ||
        data.$schema !== "https://schemas.kicad.org/drc.v1.json" ||
        data.coordinate_units !== "mm" ||
        data.kicad_version !== report.cliVersion ||
        !["error", "warning"].every((severity) => data.included_severities.includes(severity)) ||
        data.violations.some((issue) => typeof issue.type !== "string") ||
        data.ignored_checks.some((check) => typeof check.key !== "string")
      )
        throw new Error(`${fixture.name}: incomplete or malformed native DRC report`);
      const violations = data.violations;
      const counts = violations.reduce<Record<string, number>>((map, issue) => {
        map[issue.type] = (map[issue.type] ?? 0) + 1;
        return map;
      }, {});
      const unrouted = data.unconnected_items.length;
      if (fixture.drc === "connected" && (violations.length || unrouted))
        throw new Error(
          `${fixture.name}: source-connected crossing has native violations: ${JSON.stringify({ counts, unrouted })}`,
        );
      if (fixture.drc === "unrouted" && !unrouted)
        throw new Error(`${fixture.name}: independent DRC missed intentionally unrouted net`);
      if (fixture.drc === "short" && !(counts.shorting_items || counts.tracks_crossing))
        throw new Error(`${fixture.name}: independent DRC missed intentionally shorted nets`);
      if (fixture.drc === "rules" && !counts.track_width)
        throw new Error(`${fixture.name}: independent tighter .kicad_dru rule was not enforced`);
      if ((violations.length || unrouted) && result.status !== 5)
        throw new Error(`${fixture.name}: DRC violations did not return documented exit 5`);
      return {
        fixture: fixture.name,
        exitCode: result.status,
        counts,
        unrouted,
        includedSeverities: data.included_severities,
        ignoredChecks: data.ignored_checks.map((check) => check.key),
        report: output,
      };
    });
  }
  if (values.python) {
    const output = join(out, "native-geometry.json");
    rmSync(output, { force: true });
    const result = run(values.python, [
      fileURLToPath(new URL("./kicad-board-reference.py", import.meta.url)),
      "--manifest",
      manifestPath,
      "--out",
      output,
    ]);
    if (result.status !== 0)
      throw new Error(
        `pcbnew reference failed (${result.status}): ${result.stderr.trim()} ${result.stdout.trim()}`,
      );
    const geometry = JSON.parse(readFileSync(output, "utf8")) as {
      schema: string;
      status: string;
      engineVersion: string;
      fixtures: { fixture: string; status: string }[];
    };
    if (
      geometry.schema !== manifest.schema ||
      geometry.status !== "pass" ||
      typeof geometry.engineVersion !== "string" ||
      (values.cli && geometry.engineVersion !== report.cliVersion) ||
      !Array.isArray(geometry.fixtures) ||
      geometry.fixtures.length !== manifest.fixtures.length ||
      new Set(geometry.fixtures.map((item) => item.fixture)).size !== manifest.fixtures.length ||
      manifest.fixtures.some(
        (fixture) =>
          !geometry.fixtures.some(
            (item) => item.fixture === fixture.name && item.status === "pass",
          ),
      )
    )
      throw new Error(
        "pcbnew reference returned incomplete, mismatched or unsuccessful geometry evidence",
      );
    report.geometry = geometry;
  }
  report.status =
    values.cli && values.python ? "pass" : values.cli || values.python ? "partial" : "generated";
} catch (error) {
  report.status = "fail";
  report.error = error instanceof Error ? error.message : String(error);
  process.exitCode = 1;
}
const reportPath = join(out, "report.json");
writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(
  JSON.stringify({
    status: report.status,
    fixtures: manifest.fixtures.length,
    report: reportPath,
    ...(report.error ? { error: report.error } : {}),
  }),
);
