export function examPassClassList(pass: boolean): {
  "border-emerald-500/40 bg-emerald-500/10 text-emerald-100": boolean;
  "border-rose-500/40 bg-rose-500/10 text-rose-100": boolean;
} {
  return {
    "border-emerald-500/40 bg-emerald-500/10 text-emerald-100": pass,
    "border-rose-500/40 bg-rose-500/10 text-rose-100": !pass,
  };
}

export function examPassAttr(pass: boolean): "1" | "0" {
  return pass ? "1" : "0";
}

export function examRowTitle(domain: string, shortId: string): string {
  return domain ? `${domain} · ${shortId}` : shortId;
}

export function examScoreClassList(ok: boolean): {
  "text-emerald-400": boolean;
  "text-rose-400": boolean;
} {
  return {
    "text-emerald-400": ok,
    "text-rose-400": !ok,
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
