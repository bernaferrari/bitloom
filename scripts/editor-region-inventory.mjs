import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const requireFromWeb = createRequire(new URL("../apps/web/package.json", import.meta.url));
const { parse } = requireFromWeb("@babel/parser");

const file = process.argv[2] ?? "apps/web/src/editor/CircuitStudioApp.tsx";
const source = readFileSync(file, "utf8");
const ast = parse(source, { sourceType: "module", plugins: ["typescript", "jsx"] });
const regions = [];

function functionName(node, parent) {
  if (node.id?.name) return node.id.name;
  if (parent?.type === "VariableDeclarator" && parent.id.type === "Identifier")
    return parent.id.name;
  if (parent?.type === "ObjectProperty" && parent.key.type === "Identifier") return parent.key.name;
  return "anonymous";
}

function jsxName(opening) {
  const name = opening.name;
  if (name.type === "JSXIdentifier") return name.name;
  if (name.type === "JSXMemberExpression")
    return `${jsxName({ name: name.object })}.${jsxName({ name: name.property })}`;
  return "unknown";
}

function jsxLabel(node) {
  const opening = node.openingElement;
  const marker = opening.attributes.find(
    (attribute) =>
      attribute.type === "JSXAttribute" &&
      attribute.name.type === "JSXIdentifier" &&
      (attribute.name.name.startsWith("data-") ||
        attribute.name.name === "role" ||
        attribute.name.name === "aria-label"),
  );
  return marker?.type === "JSXAttribute" && marker.name.type === "JSXIdentifier"
    ? `${jsxName(opening)}[${marker.name.name}]`
    : jsxName(opening);
}

function walk(node, parent = null) {
  if (!node || typeof node !== "object") return;
  if (
    node.loc &&
    ["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"].includes(node.type)
  ) {
    regions.push({
      kind: "function",
      label: functionName(node, parent),
      start: node.loc.start.line,
      end: node.loc.end.line,
    });
  }
  if (node.type === "JSXElement" && node.loc) {
    const label = jsxLabel(node);
    if (label.includes("[") || /^[A-Z]/.test(label)) {
      regions.push({ kind: "jsx", label, start: node.loc.start.line, end: node.loc.end.line });
    }
  }
  for (const [key, value] of Object.entries(node)) {
    if (["loc", "start", "end", "extra", "errors"].includes(key)) continue;
    if (Array.isArray(value)) value.forEach((child) => walk(child, node));
    else if (value && typeof value === "object" && typeof value.type === "string")
      walk(value, node);
  }
}

walk(ast);
const ranked = regions
  .map((region) => ({ ...region, lines: region.end - region.start + 1 }))
  .filter((region) => region.lines >= 20)
  .sort((a, b) => b.lines - a.lines || a.start - b.start)
  .slice(0, 10);

console.log(`| Rank | Kind | Region | Lines | Source range |`);
console.log(`| ---: | --- | --- | ---: | --- |`);
ranked.forEach((region, index) => {
  console.log(
    `| ${index + 1} | ${region.kind} | \`${region.label}\` | ${region.lines} | \`${file}:${region.start}-${region.end}\` |`,
  );
});
