import { readFile } from "node:fs/promises";

const webRoot = new URL("../", import.meta.url);

function loadJson(relative) {
  return readFile(new URL(relative, webRoot), "utf8").then((text) => JSON.parse(text));
}

function collect(into, itemId, path, message) {
  into.push(`${itemId}: ${path}: ${message}`);
}

function checkQuiz(records, idField, domains, errors, warnings) {
  const seen = new Set();
  records.forEach((record, index) => {
    const itemId = String(record[idField] ?? `index:${index}`);
    const path = `$[${index}]`;
    if (!record[idField]) collect(errors, itemId, `${path}.${idField}`, "missing stable id");
    else if (seen.has(itemId)) collect(warnings, itemId, `${path}.${idField}`, "duplicate id");
    else seen.add(itemId);
    if (typeof record.prompt !== "string" || !record.prompt.trim()) {
      collect(errors, itemId, `${path}.prompt`, "required non-empty string");
    }
    if (!record.domainId || !domains.has(record.domainId)) {
      collect(errors, itemId, `${path}.domainId`, "unknown or missing domainId");
    }
    if (!Array.isArray(record.keyPhrases) || record.keyPhrases.length === 0) {
      collect(errors, itemId, `${path}.keyPhrases`, "keyPhrases must be a non-empty array");
    } else if (
      typeof record.minPhrases !== "number" ||
      record.minPhrases < 1 ||
      record.minPhrases > record.keyPhrases.length
    ) {
      collect(
        errors,
        itemId,
        `${path}.keyPhrases.minPhrases`,
        "minPhrases must be between 1 and keyPhrases.length",
      );
    }
  });
}

const curriculum = await readFile(new URL("src/lib/foundryCurriculum.ts", webRoot), "utf8");
const domains = new Set(
  [
    ...curriculum.matchAll(
      /id: "(digital_abstraction|boolean_algebra|cmos|combinational_hdl|sequential_timing|fsm|microarchitecture|memory_systems|interconnect|computer_org)"/g,
    ),
  ].map((match) => match[1]),
);
const skills = new Set(
  [...curriculum.matchAll(/id: "(g1\.[a-z0-9_.]+)"/g)].map((match) => match[1]),
);
const capsules = await loadJson("src/lib/content-data/signal-foundry-capsules.json");
const practice = await loadJson("src/lib/content-data/quiz1-practice.json");
const heldOut = await loadJson("src/lib/content-data/quiz1-held-out.json");
const pathPool = await loadJson("src/lib/content-data/quiz2-path.json");

const errors = [];
const warnings = [];
const capsuleIds = new Set(capsules.map((capsule) => capsule.id).filter(Boolean));
const seenCapsules = new Set();
const seenHeldOut = new Set();
capsules.forEach((capsule, index) => {
  const itemId = capsule.id ?? `index:${index}`;
  const path = `$[${index}]`;
  if (!capsule.id) collect(errors, itemId, `${path}.id`, "missing stable id");
  else if (seenCapsules.has(capsule.id)) collect(errors, itemId, `${path}.id`, "duplicate id");
  else seenCapsules.add(capsule.id);
  for (const field of ["title", "kind", "scaffold", "desire", "goal", "blurb"]) {
    if (typeof capsule[field] !== "string" || !capsule[field].trim()) {
      collect(errors, itemId, `${path}.${field}`, "required non-empty string");
    }
  }
  if (!capsule.domainId || !domains.has(capsule.domainId)) {
    collect(errors, itemId, `${path}.domainId`, "unknown or missing domainId");
  }
  if (!Array.isArray(capsule.skillIds) || capsule.skillIds.length === 0) {
    collect(errors, itemId, `${path}.skillIds`, "skillIds must be a non-empty array");
  } else {
    capsule.skillIds.forEach((skillId, skillIndex) => {
      if (!skills.has(skillId))
        collect(warnings, itemId, `${path}.skillIds[${skillIndex}]`, `dangling skill ${skillId}`);
    });
  }
  if (!Array.isArray(capsule.rows) || capsule.rows.length === 0) {
    collect(errors, itemId, `${path}.rows`, "rows must be a non-empty array");
  }
  capsule.relatedIds?.forEach((relatedId, relatedIndex) => {
    if (!capsuleIds.has(relatedId)) {
      collect(
        warnings,
        itemId,
        `${path}.relatedIds[${relatedIndex}]`,
        `dangling relatedId ${relatedId}`,
      );
    }
  });
});
heldOut.forEach((record, index) => {
  const itemId = record.id ?? `index:${index}`;
  if (!record.id) collect(errors, itemId, `$[${index}].id`, "missing stable id");
  else if (seenHeldOut.has(record.id)) collect(errors, itemId, `$[${index}].id`, "duplicate id");
  else seenHeldOut.add(record.id);
});
checkQuiz(practice, "bankId", domains, errors, warnings);
checkQuiz(heldOut, "id", domains, errors, warnings);
checkQuiz(pathPool, "bankId", domains, errors, warnings);

if (warnings.length > 0) {
  console.log(
    `content data warnings: ${warnings.length} pre-existing dangling/duplicate records (ids unchanged)`,
  );
}
if (errors.length > 0) {
  errors.slice(0, 40).forEach((issue) => console.error(issue));
  if (errors.length > 40) console.error(`… ${errors.length - 40} more`);
  process.exitCode = 1;
} else {
  console.log(
    `content data: ${capsules.length} capsules, ${practice.length + heldOut.length + pathPool.length} quiz records, 0 blocking schema issues`,
  );
}
