export type ContentIssue = Readonly<{
  itemId: string;
  path: string;
  message: string;
}>;

export type QuizOptionRecord = Readonly<{
  id?: string;
}>;

export type QuizMisconceptionRecord = Readonly<{
  distractor?: string;
  repairHint?: string;
}>;

export type QuizRecord = Readonly<{
  id?: string;
  bankId?: string;
  domainId?: string;
  prompt?: string;
  keyPhrases?: readonly string[];
  minPhrases?: number;
  heldOut?: boolean;
  difficulty?: number;
  options?: readonly QuizOptionRecord[];
  misconception?: QuizMisconceptionRecord;
}>;

export type CapsuleRecord = Readonly<{
  id?: string;
  title?: string;
  kind?: string;
  domainId?: string;
  skillIds?: readonly string[];
  scaffold?: string;
  desire?: string;
  goal?: string;
  blurb?: string;
  inputs?: readonly string[];
  outputs?: readonly string[];
  rows?: readonly { in?: Record<string, string>; out?: Record<string, string> }[];
  relatedIds?: readonly string[];
  blueprint?: { prompt?: string; keyPhrases?: readonly string[]; minPhrases?: number };
}>;

function issue(itemId: string, path: string, message: string): ContentIssue {
  return { itemId, path, message };
}

function requireText(itemId: string, path: string, value: unknown, errors: ContentIssue[]) {
  if (typeof value !== "string" || value.trim().length === 0) {
    errors.push(issue(itemId, path, "required non-empty string"));
  }
}

/**
 * Optional per-question misconception metadata: when present the repair hint
 * must be a non-empty string and the distractor must reference an existing
 * option id whenever the question's options carry ids.
 */
function requireMisconception(
  itemId: string,
  path: string,
  record: Pick<QuizRecord, "options" | "misconception">,
  errors: ContentIssue[],
) {
  const misconception = record.misconception;
  if (!misconception) return;
  requireText(itemId, `${path}.misconception.distractor`, misconception.distractor, errors);
  requireText(itemId, `${path}.misconception.repairHint`, misconception.repairHint, errors);
  const optionIds = new Set(
    (record.options ?? [])
      .map((option) => option?.id)
      .filter((id): id is string => typeof id === "string" && id.trim().length > 0),
  );
  const distractor = misconception.distractor;
  if (
    optionIds.size > 0 &&
    typeof distractor === "string" &&
    distractor.trim().length > 0 &&
    !optionIds.has(distractor)
  ) {
    errors.push(
      issue(itemId, `${path}.misconception.distractor`, `dangling distractor ${distractor}`),
    );
  }
}

function requirePhrases(
  itemId: string,
  path: string,
  phrases: readonly string[] | undefined,
  minPhrases: number | undefined,
  errors: ContentIssue[],
) {
  if (!Array.isArray(phrases) || phrases.length === 0) {
    errors.push(issue(itemId, path, "keyPhrases must be a non-empty array"));
    return;
  }
  if (typeof minPhrases !== "number" || minPhrases < 1 || minPhrases > phrases.length) {
    errors.push(
      issue(itemId, `${path}.minPhrases`, "minPhrases must be between 1 and keyPhrases.length"),
    );
  }
}

export function validateQuizRecords(
  records: readonly QuizRecord[],
  domains: ReadonlySet<string>,
  idField: "id" | "bankId",
): ContentIssue[] {
  const errors: ContentIssue[] = [];
  const seen = new Set<string>();
  records.forEach((record, index) => {
    const itemId = String(record[idField] ?? `index:${index}`);
    const path = `$[${index}]`;
    if (!record[idField]) errors.push(issue(itemId, `${path}.${idField}`, "missing stable id"));
    else if (seen.has(itemId)) errors.push(issue(itemId, `${path}.${idField}`, "duplicate id"));
    else seen.add(itemId);
    requireText(itemId, `${path}.prompt`, record.prompt, errors);
    if (!record.domainId || !domains.has(record.domainId)) {
      errors.push(issue(itemId, `${path}.domainId`, "unknown or missing domainId"));
    }
    requirePhrases(itemId, `${path}.keyPhrases`, record.keyPhrases, record.minPhrases, errors);
    if (record.difficulty !== 1 && record.difficulty !== 2 && record.difficulty !== 3) {
      errors.push(issue(itemId, `${path}.difficulty`, "difficulty must be 1, 2, or 3"));
    }
    requireMisconception(itemId, path, record, errors);
  });
  return errors;
}

export function validateCapsuleRecords(
  records: readonly CapsuleRecord[],
  domains: ReadonlySet<string>,
  skills: ReadonlySet<string>,
): ContentIssue[] {
  const errors: ContentIssue[] = [];
  const seen = new Set<string>();
  const ids = new Set(
    records.map((record) => record.id).filter((id): id is string => typeof id === "string"),
  );
  records.forEach((record, index) => {
    const itemId = record.id ?? `index:${index}`;
    const path = `$[${index}]`;
    if (!record.id) errors.push(issue(itemId, `${path}.id`, "missing stable id"));
    else if (seen.has(record.id)) errors.push(issue(itemId, `${path}.id`, "duplicate id"));
    else seen.add(record.id);
    for (const field of ["title", "kind", "scaffold", "desire", "goal", "blurb"] as const) {
      requireText(itemId, `${path}.${field}`, record[field], errors);
    }
    if (!record.domainId || !domains.has(record.domainId)) {
      errors.push(issue(itemId, `${path}.domainId`, "unknown or missing domainId"));
    }
    if (!Array.isArray(record.skillIds) || record.skillIds.length === 0) {
      errors.push(issue(itemId, `${path}.skillIds`, "skillIds must be a non-empty array"));
    } else {
      record.skillIds.forEach((skillId, skillIndex) => {
        if (!skills.has(skillId)) {
          errors.push(
            issue(itemId, `${path}.skillIds[${skillIndex}]`, `dangling skill ${skillId}`),
          );
        }
      });
    }
    if (!Array.isArray(record.inputs) || !Array.isArray(record.outputs)) {
      errors.push(issue(itemId, `${path}.inputs`, "inputs and outputs must be arrays"));
    }
    if (!Array.isArray(record.rows) || record.rows.length === 0) {
      errors.push(issue(itemId, `${path}.rows`, "rows must be a non-empty array"));
    }
    record.relatedIds?.forEach((relatedId, relatedIndex) => {
      if (!ids.has(relatedId)) {
        errors.push(
          issue(itemId, `${path}.relatedIds[${relatedIndex}]`, `dangling relatedId ${relatedId}`),
        );
      }
    });
    if (record.blueprint) {
      requireText(itemId, `${path}.blueprint.prompt`, record.blueprint.prompt, errors);
      requirePhrases(
        itemId,
        `${path}.blueprint.keyPhrases`,
        record.blueprint.keyPhrases,
        record.blueprint.minPhrases,
        errors,
      );
    }
  });
  return errors;
}
