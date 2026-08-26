#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const matrixPath = join(root, "test-vectors/logisim/useful-subset.matrix.json");
const schemaPath = join(root, "test-vectors/logisim/useful-subset.matrix.schema.json");

const matrix = JSON.parse(readFileSync(matrixPath, "utf8"));
const schema = JSON.parse(readFileSync(schemaPath, "utf8"));

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(schema);

const errors = [];
if (!validate(matrix)) {
  for (const err of validate.errors ?? []) {
    errors.push(`schema ${err.instancePath || "/"} ${err.message}`);
  }
}

const requiredCategories = [
  "combinational",
  "buses/widths",
  "sequential",
  "clocks",
  "memory",
  "hierarchy",
  "tri-state/contention",
  "labels/attributes",
  "I/O",
];
const seenIds = new Set();
const seenCategories = new Set();

for (const row of matrix.rows ?? []) {
  if (seenIds.has(row.id)) errors.push(`duplicate row id ${row.id}`);
  seenIds.add(row.id);
  seenCategories.add(row.category);
  const fixturePath = join(root, row.fixture);
  if (!existsSync(fixturePath)) {
    errors.push(`${row.id}: missing fixture ${row.fixture}`);
  }
  if (row.provenance?.license !== "MIT") {
    errors.push(`${row.id}: license must be MIT`);
  }
  if (!row.expectedTruth && !row.expectedTrace) {
    errors.push(`${row.id}: expectedTruth or expectedTrace is required`);
  }
}

for (const category of requiredCategories) {
  if (!seenCategories.has(category)) errors.push(`missing required category ${category}`);
}

if ((matrix.rows ?? []).length < 30) {
  errors.push(`expected at least 30 rows, found ${(matrix.rows ?? []).length}`);
}

if (errors.length > 0) {
  console.error("Logisim useful-subset matrix validation failed:");
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log("OK: useful-subset matrix schema and fixture paths");
console.log(`    rows=${matrix.rows.length} categories=${[...seenCategories].sort().join(",")}`);
