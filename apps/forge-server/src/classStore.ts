/*
 * Classroom data: classes, assignments and submissions, persisted through the same atomic,
 * per-path serialised writer as everything else (Store.write).
 *
 *   classes/<id>.json                 ClassRecord (students included; small)
 *   assignments/<code>.json           AssignmentRecord (full, with the starter board)
 *   submissions/<code>/<sid>.json     SubmissionRecord (full, with the submitted board)
 *
 * In memory: every class, every assignment without its starter, every submission without its board.
 */
import { createHash, randomBytes, randomInt } from "node:crypto";
import { mkdir, readFile, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import type { Store } from "./store.js";

/* ---------- Shared shapes (mirror apps/forge/src/classroom/gradeCore.ts) ---------- */

export interface PinSpec {
  label: string;
  bits: number;
}
export interface TestVector {
  name?: string;
  set: Record<string, number>;
  expect: Record<string, number | null>;
}
export interface TestSpec {
  v: 1;
  inputs: PinSpec[];
  outputs: PinSpec[];
  tests: TestVector[];
}
export interface TestOutcome {
  name: string;
  pass: boolean;
}
export interface GradeMetrics {
  gates: number;
  ps: number;
  parts: number;
  wires: number;
}
/** What is stored and shown: the grader's answer, trimmed to names and verdicts. */
export interface GradeSummary {
  score: number;
  maxScore: number;
  tests: TestOutcome[];
  metrics: GradeMetrics;
  lockedBroken?: string[];
  oscillating?: boolean;
  error?: string;
}

export interface Board {
  root: string;
  circuits: Record<string, unknown>;
}

export interface Student {
  name: string;
  joinedAt: number;
  /** Device hash; never sent to anyone. */
  dev: string;
}

export interface ClassRecord {
  id: string;
  name: string;
  joinCode: string;
  /** No automatic expiration unless the teacher chose a date at creation. */
  retainUntil?: number | null;
  /** Stable teacher principal, initially the hash of the first owner token. */
  owner: string;
  createdAt: number;
  students: Record<string, Student>;
}

export interface AssignmentMeta {
  code: string;
  classId: string;
  title: string;
  instructions: string;
  locked: string[];
  spec: TestSpec;
  due: number | null;
  showResults: boolean;
  privateTests?: boolean;
  createdAt: number;
  updatedAt: number;
}
export interface AssignmentRecord extends AssignmentMeta {
  starter: Board;
}

export interface SubmissionMeta {
  sid: string;
  name: string;
  at: number;
  count: number;
  /** Graded on the server. False only when the server runs without a grader. */
  verified: boolean;
  result: GradeSummary | null;
  testVersion?: string;
  simulatorVersion?: string;
}
export interface SubmissionRecord extends SubmissionMeta {
  project: Board;
}

/* ---------- Ids and secrets ---------- */

/** No 0/O, 1/I/L: codes are read aloud and typed from a projector. */
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const code = (n: number) => Array.from({ length: n }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
export const newClassId = () => randomBytes(9).toString("base64url");
export const newJoinCode = () => code(6);
export const newAssignmentCode = () => code(8);
export const newOwnerToken = () => randomBytes(24).toString("base64url");
export const JOIN_RE = /^[A-HJ-NP-Z2-9]{6}$/;
export const ASSIGNMENT_RE = /^[A-HJ-NP-Z2-9]{8}$/;
export const CLASS_ID_RE = /^[A-Za-z0-9_-]{12}$/;
export const SID_RE = /^[a-f0-9]{16}$/;

export const hashOwner = (token: string) =>
  createHash("sha256").update(`forge-owner:${token}`).digest("hex").slice(0, 40);
/** A student's id inside one class: stable for that device, meaningless anywhere else. */
export const studentId = (classId: string, devHash: string) =>
  createHash("sha256").update(`forge-student:${classId}:${devHash}`).digest("hex").slice(0, 16);

async function readJson<T>(path: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(path, "utf8")) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}

export class ClassStore {
  readonly classes = new Map<string, ClassRecord>();
  readonly joinCodes = new Map<string, string>();
  readonly assignments = new Map<string, AssignmentMeta>();
  readonly submissions = new Map<string, Map<string, SubmissionMeta>>();
  submissionCount = 0;

  // Credential digest → original instructor identity. Null explicitly revokes
  // the key, including replacement keys that have subsequently been rotated.
  private credentials = new Map<string, string | null>();
  private credentialWrite: Promise<void> = Promise.resolve();
  nextExpiration = Infinity;

  constructor(private readonly store: Store) {}

  private get dir() {
    return this.store.dir;
  }

  async load() {
    for (const sub of ["classes", "assignments", "submissions"])
      await mkdir(join(this.dir, sub), { recursive: true });
    const keys = await readJson<[string, string | null][]>(join(this.dir, "teacher-keys.json"));
    this.credentials = new Map(keys ?? []);
    for (const f of await readdir(join(this.dir, "classes"))) {
      if (!f.endsWith(".json")) continue;
      const rec = await readJson<ClassRecord>(join(this.dir, "classes", f));
      if (!rec) continue;
      this.nextExpiration = Math.min(this.nextExpiration, rec.retainUntil ?? Infinity);
      this.classes.set(rec.id, rec);
      this.joinCodes.set(rec.joinCode, rec.id);
    }
    for (const f of await readdir(join(this.dir, "assignments"))) {
      if (!f.endsWith(".json")) continue;
      const rec = await readJson<AssignmentRecord>(join(this.dir, "assignments", f));
      if (!rec || !this.classes.has(rec.classId)) continue;
      const { starter: _omit, ...meta } = rec;
      this.assignments.set(meta.code, meta);
    }
    for (const a of await readdir(join(this.dir, "submissions"))) {
      if (!this.assignments.has(a)) continue;
      const m = new Map<string, SubmissionMeta>();
      for (const f of await readdir(join(this.dir, "submissions", a))) {
        if (!f.endsWith(".json")) continue;
        const rec = await readJson<SubmissionRecord>(join(this.dir, "submissions", a, f));
        if (!rec) continue;
        const { project: _omit, ...meta } = rec;
        m.set(meta.sid, meta);
      }
      this.submissions.set(a, m);
      this.submissionCount += m.size;
    }
  }

  /* ----- Classes ----- */

  // A single atomic file replaces a key for every class that teacher owns.
  // A failed disk write leaves the old key active.
  principal(credential: string) {
    const principal = this.credentials.get(credential);
    return principal === undefined ? credential : principal;
  }

  async rotate(credential: string, replacement: string) {
    const update = this.credentialWrite.then(async () => {
      const owner = this.principal(credential);
      if (!owner || !this.ownedBy(owner).length) return false;
      const next = new Map(this.credentials);
      next.set(credential, null);
      next.set(replacement, owner);
      await this.store.write("teacher-keys.json", JSON.stringify([...next]));
      this.credentials = next;
      return true;
    });
    this.credentialWrite = update.then(() => {}, () => {});
    return update;
  }

  /** Called with classroom requests paused. Delete the class last so startup
   * can finish an interrupted purge using the retained expiration date. */
  async expire(now: number) {
    let next = Infinity;
    for (const c of this.classes.values()) {
      if (c.retainUntil == null) continue;
      if (c.retainUntil > now) {
        next = Math.min(next, c.retainUntil);
        continue;
      }
      if (!CLASS_ID_RE.test(c.id)) throw new Error("Invalid persisted classroom identifier");
      for (const a of this.assignmentsOf(c.id)) {
        if (!ASSIGNMENT_RE.test(a.code)) throw new Error("Invalid persisted assignment identifier");
        await rm(join(this.dir, "submissions", a.code), { recursive: true, force: true });
        await rm(join(this.dir, "assignments", a.code + ".json"), { force: true });
        this.submissionCount -= this.submissionsOf(a.code).size;
        this.submissions.delete(a.code);
        this.assignments.delete(a.code);
      }
      await rm(join(this.dir, "classes", c.id + ".json"), { force: true });
      this.classes.delete(c.id);
      this.joinCodes.delete(c.joinCode);
    }
    this.nextExpiration = next;
  }

  ownedBy(ownerHash: string) {
    return [...this.classes.values()].filter((c) => c.owner === ownerHash);
  }

  async putClass(rec: ClassRecord) {
    await this.store.write(join("classes", `${rec.id}.json`), JSON.stringify(rec));
    this.nextExpiration = Math.min(this.nextExpiration, rec.retainUntil ?? Infinity);
    this.classes.set(rec.id, rec);
    this.joinCodes.set(rec.joinCode, rec.id);
  }

  uniqueJoinCode() {
    let c = newJoinCode();
    while (this.joinCodes.has(c)) c = newJoinCode();
    return c;
  }

  /* ----- Assignments ----- */

  uniqueAssignmentCode() {
    let c = newAssignmentCode();
    while (this.assignments.has(c)) c = newAssignmentCode();
    return c;
  }

  assignmentsOf(classId: string) {
    return [...this.assignments.values()]
      .filter((a) => a.classId === classId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async putAssignment(rec: AssignmentRecord) {
    await this.store.write(join("assignments", `${rec.code}.json`), JSON.stringify(rec));
    const { starter: _omit, ...meta } = rec;
    this.assignments.set(rec.code, meta);
  }

  async getAssignment(c: string): Promise<AssignmentRecord | null> {
    if (!this.assignments.has(c)) return null;
    return readJson<AssignmentRecord>(join(this.dir, "assignments", `${c}.json`));
  }

  /* ----- Submissions ----- */

  submissionsOf(c: string) {
    return this.submissions.get(c) ?? new Map<string, SubmissionMeta>();
  }

  async putSubmission(c: string, rec: SubmissionRecord) {
    let m = this.submissions.get(c);
    if (!m) {
      await mkdir(join(this.dir, "submissions", c), { recursive: true });
      this.submissions.set(c, (m = new Map()));
    }
    if (!m.has(rec.sid)) this.submissionCount++;
    await this.store.write(join("submissions", c, `${rec.sid}.json`), JSON.stringify(rec));
    const { project: _omit, ...meta } = rec;
    m.set(rec.sid, meta);
  }

  async getSubmission(c: string, sid: string): Promise<SubmissionRecord | null> {
    if (!this.submissions.get(c)?.has(sid)) return null;
    return readJson<SubmissionRecord>(join(this.dir, "submissions", c, `${sid}.json`));
  }
}
