/** Session flag: Core lab program passed (for mission sf.rv32i-sum). */
const KEY = "circuit-studio.coreLab.v1";

function load(): Set<string> {
  if (typeof sessionStorage === "undefined") return new Set();
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as string[];
    return new Set(Array.isArray(arr) ? arr.map(String) : []);
  } catch {
    return new Set();
  }
}

function persist(s: Set<string>) {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify([...s]));
  } catch {
    /* */
  }
}

let passed = load();
const subs = new Set<() => void>();

function notify() {
  for (const s of subs) {
    try {
      s();
    } catch {
      /* */
    }
  }
}

export function markCoreLabPass(programId: string) {
  passed.add(programId);
  passed.add("*");
  persist(passed);
  notify();
}

export function coreLabPassed(programId?: string): boolean {
  if (programId) return passed.has(programId) || passed.has("sum3");
  return passed.has("*") || passed.has("sum3");
}

export function resetCoreLabPass() {
  passed = new Set();
  persist(passed);
  notify();
}

export function subscribeCoreLab(fn: () => void): () => void {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
}
