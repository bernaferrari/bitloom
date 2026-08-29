import { readFile, readdir } from "node:fs/promises";
import { parse } from "@babel/parser";

const editorRoot = new URL("../src/editor/", import.meta.url);
const mutationNames = [
  "placeComponent",
  "moveComponent",
  "deleteComponent",
  "addWire",
  "deleteWire",
  "setComponentFields",
  "setWireFields",
  "addJunction",
  "moveJunction",
  "deleteJunction",
];

// CircuitStudioApp owns the one injected collab adapter while its remaining calls migrate.
// Two pre-existing legacy modules are frozen at their current debt; every other production
// editor module has a zero-call ceiling, including all newly extracted feature controllers.
const debtCeilings = new Map([
  [
    "CircuitStudioApp.tsx",
    {
      placeComponent: 0,
      moveComponent: 0,
      deleteComponent: 0,
      addWire: 0,
      deleteWire: 0,
      setComponentFields: 0,
      setWireFields: 0,
      addJunction: 0,
      moveJunction: 0,
      deleteJunction: 0,
    },
  ],
  [
    "CircuitCanvas.tsx",
    {
      placeComponent: 4,
      moveComponent: 0,
      deleteComponent: 0,
      addWire: 3,
      deleteWire: 0,
      setComponentFields: 0,
      setWireFields: 0,
      addJunction: 0,
      moveJunction: 0,
      deleteJunction: 0,
    },
  ],
  [
    "starterSeeds.ts",
    {
      placeComponent: 3790,
      moveComponent: 0,
      deleteComponent: 0,
      addWire: 28,
      deleteWire: 0,
      setComponentFields: 0,
      setWireFields: 0,
      addJunction: 0,
      moveJunction: 0,
      deleteJunction: 0,
    },
  ],
  [
    "document/collabCommandPorts.ts",
    {
      placeComponent: 1,
      moveComponent: 1,
      deleteComponent: 1,
      addWire: 1,
      deleteWire: 1,
      setComponentFields: 1,
      setWireFields: 1,
      addJunction: 1,
      moveJunction: 1,
      deleteJunction: 1,
    },
  ],
]);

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

function countMutations(ast) {
  const counts = Object.fromEntries(mutationNames.map((name) => [name, 0]));
  function visit(node) {
    if (
      node?.type === "CallExpression" &&
      node.callee?.type === "Identifier" &&
      node.callee.name in counts
    ) {
      counts[node.callee.name] += 1;
    }
    for (const value of Object.values(node ?? {})) {
      if (Array.isArray(value))
        value.forEach(
          (child) => child && typeof child === "object" && "type" in child && visit(child),
        );
      else if (value && typeof value === "object" && "type" in value) visit(value);
    }
  }
  visit(ast);
  return counts;
}

const regressions = [];
const files = await sourceFiles(editorRoot);
for (const relative of files) {
  const sourceText = await readFile(new URL(relative, editorRoot), "utf8");
  const ast = parse(sourceText, { sourceType: "module", plugins: ["typescript", "jsx"] });
  const counts = countMutations(ast);
  const ceiling =
    debtCeilings.get(relative) ?? Object.fromEntries(mutationNames.map((name) => [name, 0]));
  for (const name of mutationNames) {
    if (counts[name] > ceiling[name])
      regressions.push(`${relative}: ${name}=${counts[name]} exceeds ${ceiling[name]}`);
  }
  if (relative.startsWith("features/") && sourceText.split("\n").length > 1000) {
    regressions.push(`${relative}: feature module exceeds 1000 lines`);
  }
}

if (regressions.length > 0) {
  regressions.forEach((regression) => console.error(regression));
  process.exitCode = 1;
} else {
  console.log(
    `editor command boundary: ${files.length} production modules checked; one adapter; new-module ceiling=0`,
  );
}
