export function hdlCircuitName(name: string): string {
  return name.replace(/\W+/g, "_") || "circuit";
}

export const PACKED_HDL_STATUS = {
  "mixed-simulation-models": "status.packedMixed",
  "unsupported-packed-component": "status.packedUnsupported",
  "invalid-wire-endpoint": "status.packedEndpoint",
  "wire-width-mismatch": "status.packedWidth",
  "net-width-mismatch": "status.packedWidth",
} as const;

export function packedHdlStatusKey(
  code: keyof typeof PACKED_HDL_STATUS,
): (typeof PACKED_HDL_STATUS)[keyof typeof PACKED_HDL_STATUS] {
  return PACKED_HDL_STATUS[code];
}

export function hdlLanguageLabel(language: "verilog" | "vhdl"): "VHDL" | "Verilog" {
  return language === "vhdl" ? "VHDL" : "Verilog";
}

export function logisimImportStatus(
  ok: boolean,
  profile: string,
  warningCount: number,
  firstError: string | undefined,
  seeReport: string,
  failed: (err: string) => string,
  circ: (profile: string) => string,
  warnSuffix: (n: string) => string,
): string {
  if (!ok) return failed(firstError ?? seeReport);
  return circ(profile) + (warningCount ? warnSuffix(String(warningCount)) : "");
}
