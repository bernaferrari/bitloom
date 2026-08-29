import { exportScalarNetlistToHdl } from "@signal-foundry/hdl";
import type { Netlist } from "@signal-foundry/simulator-js";

export type ScalarStudioHdlLanguage = "verilog" | "vhdl";

export type ScalarStudioHdlExport =
  | Readonly<{ ok: true; code: string }>
  | Readonly<{
      ok: false;
      diagnosticCount: number;
      gateKinds: readonly string[];
      visibleComponentIds: readonly string[];
    }>;

/** Converts package diagnostics into the editor actions needed for a fail-closed export. */
export function prepareScalarStudioHdlExport(
  language: ScalarStudioHdlLanguage,
  entityName: string,
  netlist: Netlist,
  visibleComponentIds: ReadonlySet<string>,
): ScalarStudioHdlExport {
  const result = exportScalarNetlistToHdl(language, entityName, netlist);
  if (result.ok) return { ok: true, code: result.code };

  return {
    ok: false,
    diagnosticCount: result.diagnostics.length,
    gateKinds: [...new Set(result.diagnostics.map((diagnostic) => diagnostic.gateKind))],
    visibleComponentIds: [
      ...new Set(
        result.diagnostics
          .map((diagnostic) => diagnostic.source.gateId)
          .filter((id) => visibleComponentIds.has(id)),
      ),
    ],
  };
}
