import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const repository = fileURLToPath(new URL("../", import.meta.url));
const forgeRoot = path.join(repository, "apps/forge/src");
const configPath = path.join(repository, ".oxlintrc.json");
const files = ["apps/forge/**/*.ts", "apps/forge/**/*.tsx"];
// Use the same CSS parser as Forge's declared Vite toolchain.
const forgeRequire = createRequire(path.join(repository, "apps/forge/package.json"));
const viteRequire = createRequire(forgeRequire.resolve("vite"));
const postcss = viteRequire("postcss");
const lintRequire = createRequire(import.meta.resolve("@shadcn/lint"));
const { defaultConfig } = lintRequire("cn/config");
const groupNames = new Set(Object.keys(defaultConfig().classGroups));
const policyWords = new Set([
  "layout",
  "color",
  "typography",
  "spacing",
  "shape",
  "effects",
  "motion",
]);

function stylesheets(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? stylesheets(target) : target.endsWith(".css") ? [target] : [];
  });
}

// Read class selector tokens only; strings and attribute selectors are not class declarations.
function classSelectors(selector) {
  const classes = [];
  let quote = "";
  let brackets = 0;
  for (let index = 0; index < selector.length; index++) {
    const char = selector[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = "";
      continue;
    }
    if (char === '"' || char === "'") quote = char;
    else if (char === "[") brackets++;
    else if (char === "]") brackets--;
    else if (!brackets && char === ".") {
      const token = selector.slice(index + 1).match(/^[-_a-zA-Z][-_a-zA-Z0-9]*/)?.[0];
      if (token) {
        classes.push(token);
        index += token.length;
      }
    }
  }
  return classes;
}

const declared = new Set();
for (const stylesheet of stylesheets(forgeRoot)) {
  const ast = postcss.parse(fs.readFileSync(stylesheet, "utf8"), { from: stylesheet });
  ast.walkRules((rule) => classSelectors(rule.selector).forEach((name) => declared.add(name)));
}
const allow = [...declared].sort();
const ambiguous = allow.filter((name) => groupNames.has(name) || policyWords.has(name));
if (ambiguous.length) {
  throw new Error(
    `Forge CSS classes collide with lint policy groups: ${ambiguous.join(", ")}. Rename these selectors with the forge- prefix so the registry stays exact.`,
  );
}
const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
const matches = (override) => JSON.stringify(override.files) === JSON.stringify(files);
const actual = config.overrides?.find(matches);
const expected = { files, rules: { "shadcn/no-unknown-classes": ["error", { allow }] } };
if (process.argv.includes("--write")) {
  config.overrides = [
    ...(config.overrides ?? []).filter((override) => !matches(override)),
    expected,
  ];
  fs.writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`);
  console.log(
    `Registered ${allow.length} exact Forge CSS classes; all shadcn rules remain enabled.`,
  );
} else if (JSON.stringify(actual) !== JSON.stringify(expected)) {
  console.error(
    "Forge CSS registry differs from its declared selectors. Run node scripts/check-forge-css-registry.mjs --write after reviewing the CSS changes.",
  );
  process.exitCode = 1;
} else {
  console.log(`Forge CSS registry: ${allow.length} exact declared classes, scoped to Forge.`);
}
