import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "@babel/parser";

const webRoot = fileURLToPath(new URL("..", import.meta.url));
const dataDir = join(webRoot, "src/lib/content-data");

function propKey(key) {
  if (key.type === "Identifier") return key.name;
  if (key.type === "StringLiteral") return key.value;
  throw new Error(`unsupported key ${key.type}`);
}

function astToJson(node) {
  if (!node) return null;
  switch (node.type) {
    case "ObjectExpression":
      return Object.fromEntries(
        node.properties.flatMap((property) => {
          if (property.type !== "ObjectProperty" || property.computed) {
            throw new Error(`non-literal object property ${property.type}`);
          }
          const value = astToJson(property.value);
          return value === undefined ? [] : [[propKey(property.key), value]];
        }),
      );
    case "ArrayExpression":
      return node.elements.map((element) => astToJson(element));
    case "StringLiteral":
    case "NumericLiteral":
    case "BooleanLiteral":
      return node.value;
    case "NullLiteral":
      return null;
    case "Identifier":
      if (node.name === "undefined") return undefined;
      throw new Error(`non-literal identifier ${node.name}`);
    case "UnaryExpression":
      if (node.operator === "-" && node.argument.type === "NumericLiteral")
        return -node.argument.value;
      throw new Error(`unsupported unary ${node.operator}`);
    case "TemplateLiteral":
      if (node.expressions.length === 0) return node.quasis[0]?.value.cooked ?? "";
      throw new Error("interpolated template");
    case "TSAsExpression":
    case "TSSatisfiesExpression":
    case "TSTypeAssertion":
    case "ParenthesizedExpression":
      return astToJson(node.expression);
    default:
      throw new Error(`unsupported node ${node.type}`);
  }
}

function findArray(ast, name) {
  let found = null;
  function visit(node) {
    if (!node || typeof node !== "object" || found) return;
    if (
      (node.type === "VariableDeclarator" || node.type === "TSDeclareVariable") &&
      node.id?.type === "Identifier" &&
      node.id.name === name &&
      node.init
    ) {
      found =
        node.init.type === "TSAsExpression" || node.init.type === "TSSatisfiesExpression"
          ? node.init.expression
          : node.init;
      return;
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === "object" && "type" in value) visit(value);
    }
  }
  visit(ast);
  if (!found) throw new Error(`array ${name} not found`);
  return found;
}

function replaceRange(source, node, replacement) {
  const start = node.start;
  const end = node.end;
  if (start == null || end == null) throw new Error("missing range");
  return source.slice(0, start) + replacement + source.slice(end);
}

const jobs = [
  {
    file: "src/lib/foundryCurriculum.ts",
    name: "SIGNAL_FOUNDRY",
    json: "signal-foundry-capsules.json",
    importName: "signalFoundryCapsuleRecords",
    replacement: "signalFoundryCapsuleRecords as ChallengeCapsule[]",
  },
  {
    file: "src/lib/quiz1Bank.ts",
    name: "PRACTICE_POOL",
    json: "quiz1-practice.json",
    importName: "quiz1PracticeRecords",
    replacement: 'quiz1PracticeRecords as (Omit<QuizItem, "id"> & { bankId: string })[]',
  },
  {
    file: "src/lib/quiz1Bank.ts",
    name: "HELD_OUT",
    json: "quiz1-held-out.json",
    importName: "quiz1HeldOutRecords",
    replacement: "quiz1HeldOutRecords as QuizItem[]",
  },
  {
    file: "src/lib/quiz2Bank.ts",
    name: "PATH_POOL",
    json: "quiz2-path.json",
    importName: "quiz2PathRecords",
    replacement: 'quiz2PathRecords as (Omit<QuizItem, "id"> & { bankId: string })[]',
  },
];

await mkdir(dataDir, { recursive: true });

const sources = new Map();
for (const job of jobs) {
  const path = join(webRoot, job.file);
  if (!sources.has(path)) sources.set(path, await readFile(path, "utf8"));
}

for (const job of jobs) {
  const path = join(webRoot, job.file);
  const source = sources.get(path);
  const ast = parse(source, { sourceType: "module", plugins: ["typescript"], errorRecovery: true });
  const array = findArray(ast, job.name);
  const records = astToJson(array);
  await writeFile(join(dataDir, job.json), `${JSON.stringify(records)}\n`);
  const importLine = `import ${job.importName} from "./content-data/${job.json}" with { type: "json" };\n`;
  let next = replaceRange(source, array, job.replacement);
  if (!next.includes(job.importName)) {
    const firstImport = next.indexOf("import ");
    next =
      firstImport === -1
        ? importLine + next
        : next.slice(0, firstImport) + importLine + next.slice(firstImport);
  }
  next = next.replace(
    /\n\/\/ @ts-expect-error TS2590[^\n]*\nexport const SIGNAL_FOUNDRY/,
    "\nexport const SIGNAL_FOUNDRY",
  );
  sources.set(path, next);
  console.log(`${job.file}:${job.name} -> ${records.length} records`);
}

for (const [path, source] of sources) {
  await writeFile(path, source);
  console.log(`wrote ${path.slice(webRoot.length + 1)} (${source.split("\n").length} lines)`);
}
void dirname;
