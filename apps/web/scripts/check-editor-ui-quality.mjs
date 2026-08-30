import { readFile, readdir } from "node:fs/promises";
import { parse } from "@babel/parser";

const roots = ["editor", "components", "pages"];
const sourceRoot = new URL("../src/", import.meta.url);
const violations = [];

async function files(directory, prefix) {
  const entries = await readdir(directory, { withFileTypes: true });
  const result = [];
  for (const entry of entries) {
    const relative = `${prefix}/${entry.name}`;
    if (entry.isDirectory())
      result.push(...(await files(new URL(`${entry.name}/`, directory), relative)));
    else if (/\.tsx?$/.test(entry.name) && !/\.(?:test|spec)\./.test(entry.name))
      result.push(relative);
  }
  return result;
}

function inspectText(relative, text, location) {
  const checks = [
    [/text-\[(?:[0-9]|1[01])(?:\.\d+)?px\]/g, "normal copy below 12px"],
    [/tracking-(?:tight|tighter)|tracking-\[-/g, "negative letter spacing"],
    [/transition-all/g, "transition-all"],
  ];
  for (const [pattern, message] of checks) {
    if (pattern.test(text))
      violations.push(`${relative}${location ? `:${location}` : ""}: ${message}`);
  }
}

for (const root of roots) {
  for (const relative of await files(new URL(`${root}/`, sourceRoot), root)) {
    const source = await readFile(new URL(relative, sourceRoot), "utf8");
    const ast = parse(source, { sourceType: "module", plugins: ["typescript", "jsx"] });
    const visit = (node) => {
      if (node?.type === "StringLiteral") inspectText(relative, node.value, node.loc?.start.line);
      if (node?.type === "TemplateElement")
        inspectText(relative, node.value.raw, node.loc?.start.line);
      for (const value of Object.values(node ?? {})) {
        if (Array.isArray(value))
          value.forEach(
            (child) => child && typeof child === "object" && "type" in child && visit(child),
          );
        else if (value && typeof value === "object" && "type" in value) visit(value);
      }
    };
    visit(ast);
  }
}

for (const relative of ["index.css", "editor/editorStudio.css"]) {
  const css = await readFile(new URL(relative, sourceRoot), "utf8");
  const lines = css.split("\n");
  lines.forEach((line, index) => {
    const px = [...line.matchAll(/font-size:\s*([0-9.]+)px/g)];
    if (px.some((match) => Number(match[1]) < 12))
      violations.push(`${relative}:${index + 1}: font size below 12px`);
    const rem = [...line.matchAll(/font-size:\s*([0-9.]+)rem/g)];
    if (rem.some((match) => Number(match[1]) * 16 < 12))
      violations.push(`${relative}:${index + 1}: rem font size below 12px at a 16px root`);
    if (/letter-spacing:\s*-/.test(line))
      violations.push(`${relative}:${index + 1}: negative letter spacing`);
    if (/transition:\s*all\b/.test(line))
      violations.push(`${relative}:${index + 1}: transition-all`);
  });
}

if (violations.length) {
  violations.forEach((violation) => console.error(violation));
  process.exitCode = 1;
} else {
  console.log("editor UI quality: copy >=12px; no negative tracking; no transition-all");
}
