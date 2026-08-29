import { spawnSync } from "node:child_process";

function envFlag(name: string): boolean | undefined {
  const value = process.env[name];
  if (value === undefined) return undefined;
  return value !== "" && value !== "0" && value !== "false";
}

/** Release/CI must fail if the local HDL job's tools are absent. Local runs may skip. */
export const HDL_TOOLS_REQUIRED = envFlag("HDL_TOOLS_REQUIRED") ?? Boolean(process.env.CI);

export function hasHdlTool(tool: string): boolean {
  return ["--version", "-V"].some(
    (flag) => spawnSync(tool, [flag], { stdio: "ignore" }).status === 0,
  );
}

/** Skip only when tools are optional and missing. Never skip in CI/release. */
export function skipOptionalHdlTool(tool: string): boolean {
  return !HDL_TOOLS_REQUIRED && !hasHdlTool(tool);
}
