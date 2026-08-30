import { readFile, readdir } from "node:fs/promises";

const sourceRoot = new URL("../src/", import.meta.url);

// Production TypeScript exemptions are forbidden. New migration debt must not be hidden.
const allowedNoCheck = new Set();

async function sourceFiles(directory, prefix = "") {
  const entries = await readdir(directory, { withFileTypes: true });
  const result = [];
  for (const entry of entries) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      result.push(...(await sourceFiles(new URL(`${entry.name}/`, directory), relative)));
    } else if (/\.(?:ts|tsx)$/.test(entry.name) && !/\.(?:test|spec)\./.test(entry.name)) {
      result.push(relative);
    }
  }
  return result;
}

const violations = [];
const exemptions = [];
for (const relative of await sourceFiles(sourceRoot)) {
  const source = await readFile(new URL(relative, sourceRoot), "utf8");
  if (!/@ts-nocheck\b/.test(source)) continue;
  exemptions.push(relative);
  if (!allowedNoCheck.has(relative)) violations.push(`${relative}: new @ts-nocheck exemption`);
}

if (violations.length > 0) {
  violations.forEach((violation) => console.error(violation));
  process.exitCode = 1;
} else {
  console.log(
    `TypeScript exemption ratchet: ${exemptions.length}/${allowedNoCheck.size} frozen production exemptions remain`,
  );
}
