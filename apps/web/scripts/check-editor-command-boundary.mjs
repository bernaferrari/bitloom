import { readFile } from "node:fs/promises";
import { parse } from "@babel/parser";

const sourceUrl = new URL("../src/editor/CircuitStudioApp.tsx", import.meta.url);
const sourceText = await readFile(sourceUrl, "utf8");
const sourceFile = parse(sourceText, { sourceType: "module", plugins: ["typescript", "jsx"] });

// Ratchet existing migration debt. Lower a ceiling whenever direct calls move behind EditorCommand.
const ceilings = new Map([
  ["placeComponent", 77],
  ["moveComponent", 7],
  ["deleteComponent", 8],
  ["addWire", 124],
  ["deleteWire", 6],
  ["setComponentFields", 21],
  ["setWireFields", 0],
]);
const counts = new Map([...ceilings.keys()].map((name) => [name, 0]));

function visit(node) {
  if (node?.type === "CallExpression" && node.callee?.type === "Identifier" && counts.has(node.callee.name)) {
    counts.set(node.callee.name, counts.get(node.callee.name) + 1);
  }
  for (const value of Object.values(node ?? {})) {
    if (Array.isArray(value)) {
      for (const child of value) if (child && typeof child === "object" && "type" in child) visit(child);
    } else if (value && typeof value === "object" && "type" in value) {
      visit(value);
    }
  }
}
visit(sourceFile);

const regressions = [...counts].filter(([name, count]) => count > ceilings.get(name));
if (regressions.length > 0) {
  for (const [name, count] of regressions) {
    console.error(`${name}: ${count} direct calls exceeds command-boundary ceiling ${ceilings.get(name)}`);
  }
  process.exitCode = 1;
} else {
  console.log(`editor command boundary: ${[...counts].map(([name, count]) => `${name}=${count}`).join(", ")}`);
}
