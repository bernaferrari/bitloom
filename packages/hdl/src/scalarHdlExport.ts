import type { Netlist } from "@signal-foundry/simulator-js";
import { exportNetlistToVerilog } from "./exportFormats";
import type { ScalarHdlExportResult, ScalarHdlLanguage } from "./scalarHdl";
import { exportNetlistToVhdl } from "./vhdl";

/** One fail-closed entry point for editor export actions. */
export function exportScalarNetlistToHdl(
  language: ScalarHdlLanguage,
  entityNameOrNetlist: string | Netlist,
  maybeNetlist?: Netlist,
): ScalarHdlExportResult {
  return language === "verilog"
    ? exportNetlistToVerilog(entityNameOrNetlist, maybeNetlist)
    : exportNetlistToVhdl(entityNameOrNetlist, maybeNetlist);
}
