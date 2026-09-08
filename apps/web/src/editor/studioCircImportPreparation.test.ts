import { describe, expect, it } from "vitest";
import { parseCircXml } from "@signal-foundry/logisim-compat";
import { prepareCircImport, failedCircPlacement } from "./studioCircImportPreparation";
import { exportStudioCircuitAsLogisim } from "./studioLogisimExport";

const report = (body: string) =>
  parseCircXml(
    `<project source="4.1.0"><main name="main"/><circuit name="main">${body}</circuit></project>`,
  );
describe("file import preparation", () => {
  it("does not mistake parser mapping for verified external placement", () => {
    const parsed = report(
      '<comp name="RAM" loc="(100,100)"><a name="addrWidth" val="3"/><a name="dataWidth" val="1"/></comp>',
    );
    expect(parsed.items.find((item) => item.kind === "component")?.classification).toBe(
      "equivalent",
    );
    expect(() => prepareCircImport(parsed)).toThrow(/appearance/);
    const failed = failedCircPlacement(parsed, new Error("Cannot place this RAM appearance"));
    expect(failed.ok).toBe(false);
    expect(failed.errors).toContain("Cannot place this RAM appearance");
    expect(failed.project).toBe(parsed.project);
  });
  it("restores native wire paths and remaps pin identities after export", () => {
    const exported = exportStudioCircuitAsLogisim(
      "Round trip",
      "main",
      [
        { id: "a", typeId: "C-INPUT", x: 100, y: 100 },
        { id: "y", typeId: "C-OUTPUT", x: 300, y: 100, rotation: 90 },
      ],
      [
        {
          id: "wire",
          points: [128, 114, 200, 114, 200, 100, 314, 100],
          start: { componentId: "a", pinId: "y", role: "source" },
          end: { componentId: "y", pinId: "a", role: "target" },
        },
      ],
    );
    if (!exported.ok) throw new Error("Export failed");
    const restored = prepareCircImport(parseCircXml(exported.xml));
    expect(restored.wires).toHaveLength(1);
    expect(restored.wires[0]?.points.flatMap((point) => [point.x, point.y])).toEqual([
      128, 114, 200, 114, 200, 100, 314, 100,
    ]);
    expect(restored.components[1]?.rotation).toBe(90);
    expect(restored.wires[0]?.start?.componentId).toBe(restored.components[0]?.id);
    expect(restored.wires[0]?.end?.componentId).toBe(restored.components[1]?.id);
    expect(restored.components[0]?.id).not.toBe("a");
  });
  it("rejects a wire group without its path instead of dropping it", () => {
    const parsed = parseCircXml(
      '<project signal-foundry-geometry="native-v1"><main name="main"/><circuit name="main"><wire from="(0,0)" to="(10,0)" signal-foundry-wire="missing"/></circuit></project>',
    );
    expect(() => prepareCircImport(parsed)).toThrow(/wire group/);
  });
});
