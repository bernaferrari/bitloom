import { readSpec, type IsaSpec } from "./spec";

/** Saved instruction sets, one per CPU id. No app imports, so share links can use it too. */
export const MINIBETA = "minibeta";
const KEY = (cpu: string) => `forge:isa:${cpu}`;
const listeners = new Set<() => void>();
let version = 0;

export const isaVersion = () => version;
export function onIsaChange(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export const notifyIsa = () => {
  version++;
  for (const fn of listeners) fn();
};

export function loadIsa(cpu: string): IsaSpec | null {
  try {
    const raw = localStorage.getItem(KEY(cpu));
    return raw ? readSpec(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveIsa(cpu: string, spec: IsaSpec) {
  try {
    localStorage.setItem(KEY(cpu), JSON.stringify(spec));
  } catch {
    /* a full disk only loses the latest edit */
  }
  notifyIsa();
}

