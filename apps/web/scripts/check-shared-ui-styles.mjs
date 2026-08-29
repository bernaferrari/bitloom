import { readFile, readdir } from "node:fs/promises";

const uiRoot = new URL("../../../packages/ui/src/", import.meta.url);
const webEntry = await readFile(new URL("../src/index.tsx", import.meta.url), "utf8");
const styles = await readFile(new URL("styles.css", uiRoot), "utf8");
const sourceFiles = (await readdir(uiRoot)).filter((name) => name.endsWith(".tsx"));
const exportedClasses = new Set();

for (const name of sourceFiles) {
  const source = await readFile(new URL(name, uiRoot), "utf8");
  for (const match of source.matchAll(/\bcs-[a-z0-9-]+\b/g)) exportedClasses.add(match[0]);
}

const violations = [];
if (!webEntry.includes('import "@signal-foundry/ui/styles.css"')) {
  violations.push("web entry does not import @signal-foundry/ui/styles.css");
}
for (const className of exportedClasses) {
  if (!styles.includes(`.${className}`))
    violations.push(`shared UI class has no style: ${className}`);
}
if (/(^|[}\n])\s*(?::root|html|body|#root|\*)\b/m.test(styles)) {
  violations.push(
    "shared UI stylesheet must remain component-scoped and cannot define root/global selectors",
  );
}

if (violations.length) {
  violations.forEach((violation) => console.error(violation));
  process.exitCode = 1;
} else {
  console.log(`shared UI styles: ${exportedClasses.size} exported classes covered and bundled`);
}
