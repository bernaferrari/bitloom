import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const sourceRoot = new URL("../src/", import.meta.url);
const testFiles = [];
const assertionless = [];
const editorSourceReaders = [];
const uiSourceReaders = [];

function walk(directory) {
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) {
      walk(path);
      continue;
    }
    if (!/\.test\.[cm]?[jt]sx?$/.test(entry)) continue;
    testFiles.push(path);
    const source = readFileSync(path, "utf8");
    if (!/\bexpect\s*\(|\bassert(?:\s*\(|\.)/.test(source)) assertionless.push(path);
    if (/\breadFile(?:Sync)?\b/.test(source)) {
      const relativePath = relative(sourceRoot.pathname, path);
      if (relativePath.startsWith("editor/")) editorSourceReaders.push(relativePath);
      if (/\.(?:tsx|jsx|css|html)\b/i.test(source)) uiSourceReaders.push(relativePath);
    }
  }
}

walk(sourceRoot.pathname);

if (assertionless.length || editorSourceReaders.length || uiSourceReaders.length) {
  if (assertionless.length) {
    console.error("Test files must contain an executable assertion:");
    for (const path of assertionless) console.error(`- ${relative(sourceRoot.pathname, path)}`);
  }
  if (editorSourceReaders.length) {
    console.error(
      "Editor tests must execute the editor contract instead of reading implementation files:",
    );
    for (const path of editorSourceReaders) console.error(`- ${path}`);
  }
  if (uiSourceReaders.length) {
    console.error(
      "UI tests must render or exercise behavior instead of reading implementation files:",
    );
    for (const path of uiSourceReaders) console.error(`- ${path}`);
  }
  process.exit(1);
}

const sourceReaderCount = testFiles.filter((path) =>
  /\breadFile(?:Sync)?\b/.test(readFileSync(path, "utf8")),
).length;
console.log(
  `Test quality: ${testFiles.length} files, ${sourceReaderCount} legacy data/content readers, no empty/editor/UI source-contract suites`,
);
