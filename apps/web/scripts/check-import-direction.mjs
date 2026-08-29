import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const editorRoot = new URL("../src/editor/", import.meta.url);

// CircuitStudioApp.tsx is the coordinator: it may import from any module.
// Every other editor module must communicate with the app layer through typed
// ports, so importing CircuitStudioApp.tsx or CircuitStudioView.tsx directly is
// forbidden. Circular dependencies are ratcheted: the ceilings below freeze the
// existing debt; any NEW cycle (new SCC) or new node pulled into a cycle fails.

const coordinator = "CircuitStudioApp.tsx";
const forbiddenTargets = new Set(["CircuitStudioApp.tsx", "CircuitStudioView.tsx"]);

// Baseline measured at introduction (HEAD 417de42e). Ratchet fails on growth.
const debtCeiling = { sccCount: 21, sccNodes: 119 };
const forbiddenImportCeiling = new Map([["CircuitStudio.tsx", 1]]);

async function sourceFiles(directory, prefix = "") {
  const entries = await readdir(directory, { withFileTypes: true });
  const result = [];
  for (const entry of entries) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory())
      result.push(...(await sourceFiles(new URL(`${entry.name}/`, directory), relative)));
    else if (/\.(?:ts|tsx)$/.test(entry.name) && !/\.(?:test|spec)\./.test(entry.name))
      result.push(relative);
  }
  return result;
}

const files = new Set(await sourceFiles(editorRoot));

function resolveImport(fromFile, specifier) {
  if (!specifier.startsWith(".")) return null;
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), specifier));
  const candidates = [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`];
  for (const candidate of candidates) {
    if (files.has(candidate)) return candidate;
  }
  return null;
}

const graph = new Map(); // file -> Set of files it imports
const violations = [];

for (const relative of files) {
  const sourceText = await readFile(new URL(relative, editorRoot), "utf8");
  const importRegex =
    /(?:^|\n)\s*(?:import\s[^;]*?from\s*|export\s[^;]*?from\s*|import\s*\(\s*|require\s*\(\s*)["']([^"']+)["']/g;
  let match;
  const edges = new Set();
  while ((match = importRegex.exec(sourceText)) !== null) {
    const resolved = resolveImport(relative, match[1]);
    if (resolved) edges.add(resolved);
  }
  graph.set(relative, edges);
  if (relative !== coordinator) {
    const ceiling = forbiddenImportCeiling.get(relative) ?? 0;
    const forbidden = [...edges].filter((target) => forbiddenTargets.has(target));
    if (forbidden.length > ceiling) {
      violations.push(
        `${relative}: ${forbidden.length} forbidden imports (${forbidden.join(", ")}) exceed ceiling ${ceiling} (communicate through typed ports instead)`,
      );
    }
  }
}

// Tarjan's strongly connected components; an SCC with >1 node (or a self-edge)
// is a circular dependency.
const index = new Map();
const lowlink = new Map();
const onStack = new Set();
const stack = [];
let counter = 0;
const cycles = [];

function strongConnect(node) {
  index.set(node, counter);
  lowlink.set(node, counter);
  counter += 1;
  stack.push(node);
  onStack.add(node);
  for (const next of graph.get(node)) {
    if (!index.has(next)) {
      strongConnect(next);
      lowlink.set(node, Math.min(lowlink.get(node), lowlink.get(next)));
    } else if (onStack.has(next)) {
      lowlink.set(node, Math.min(lowlink.get(node), index.get(next)));
    }
  }
  if (lowlink.get(node) === index.get(node)) {
    const component = [];
    let member;
    do {
      member = stack.pop();
      onStack.delete(member);
      component.push(member);
    } while (member !== node);
    const isCycle = component.length > 1 || graph.get(node).has(node);
    if (isCycle) cycles.push(component.sort());
  }
}

for (const node of files) {
  if (!index.has(node)) strongConnect(node);
}

if (
  cycles.length > debtCeiling.sccCount ||
  cycles.reduce((sum, c) => sum + c.length, 0) > debtCeiling.sccNodes
) {
  for (const cycle of cycles) {
    violations.push(`circular dependency: ${[...cycle, cycle[0]].join(" -> ")}`);
  }
  violations.push(
    `dependency ratchet: ${cycles.length} circular SCCs over ${cycles.reduce((s, c) => s + c.length, 0)} nodes exceeds frozen ceiling { sccCount: ${debtCeiling.sccCount}, sccNodes: ${debtCeiling.sccNodes} }`,
  );
}

if (violations.length > 0) {
  violations.forEach((violation) => console.error(violation));
  process.exitCode = 1;
} else {
  console.log(
    `import direction: ${files.size} editor modules checked; ${forbiddenImportCeiling.size} legacy coordinator import(s) frozen; circular-dependency ceiling { sccCount: ${debtCeiling.sccCount}, sccNodes: ${debtCeiling.sccNodes} }`,
  );
}
