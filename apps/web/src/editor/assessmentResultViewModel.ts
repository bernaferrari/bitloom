export function examPassClassList(pass: boolean): {
  "border-success/40 bg-success/10 text-success": boolean;
  "border-destructive/40 bg-destructive/10 text-destructive": boolean;
} {
  return {
    "border-success/40 bg-success/10 text-success": pass,
    "border-destructive/40 bg-destructive/10 text-destructive": !pass,
  };
}

export function examPassAttr(pass: boolean): "1" | "0" {
  return pass ? "1" : "0";
}

export function examRowTitle(domain: string, shortId: string): string {
  return domain ? `${domain} · ${shortId}` : shortId;
}

export function examScoreClassList(ok: boolean): {
  "text-success": boolean;
  "text-destructive": boolean;
} {
  return {
    "text-success": ok,
    "text-destructive": !ok,
  };
}

export function hasWeakDomains(fail: readonly string[] | undefined): boolean {
  return (fail?.length ?? 0) > 0;
}

export function examPathAttr(isPath: boolean): "1" | "0" {
  return isPath ? "1" : "0";
}

export function examHomeHref(): "/#support" {
  return "/#support";
}

export function hasSpecialtyElectives(fail: readonly string[] | undefined, count: number): boolean {
  return hasWeakDomains(fail) && count > 0;
}

export function isPathMode(mode: string): boolean {
  return mode === "path";
}
