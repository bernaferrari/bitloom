/*
 * Classroom API: a teacher posts one link, students open the starter, work, check and submit, and
 * the teacher sees everyone's results.
 *
 * Identity stays minimal, like the rest of the server:
 * - Teacher: a secret owner token (X-Forge-Owner), minted by the server on the first class and kept
 *   in the teacher's browser. Only its hash is stored. There is no email: this server has none.
 * - Student: the existing anonymous device id plus a display name. No passwords.
 *
 * A configured school gateway replaces these credentials with authenticated identities.
 * The server checks submissions when a grader is available. A practice class can
 * accept unverified scores without one. Private tests always require the grader.
 */
import type { IncomingMessage } from "node:http";
import { timingSafeEqual } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import type { Config } from "./config.js";
import { contentVersion, REPLAY_FORMAT, testVersion } from "./evidence.js";
import { schoolIdentity } from "./classroomIdentity.js";
import { TokenBuckets } from "./rateLimit.js";
import { hashDevice, type Store } from "./store.js";
import * as v from "./validate.js";
import { HttpError, bad } from "./validate.js";
import {
  ASSIGNMENT_RE,
  CLASS_ID_RE,
  ClassStore,
  JOIN_RE,
  SID_RE,
  hashOwner,
  newClassId,
  newOwnerToken,
  studentId,
  type AssignmentMeta,
  type AssignmentRecord,
  type Board,
  type ClassRecord,
  type GradeSummary,
  type PinSpec,
  type SubmissionMeta,
  type TestSpec,
  type TestVector,
} from "./classStore.js";

/** `grade(project, spec, opts)`: the grader core (apps/forge/src/grading or src/classroom/gradeCore.ts). */
export type Grader = (
  project: { main: string; circuits: Record<string, unknown>; name?: string },
  spec: TestSpec,
  opts: { locked: string[]; starter: { main: string; circuits: Record<string, unknown> } },
) => unknown;

export interface Reply {
  status: number;
  body: unknown;
  headers?: Record<string, string>;
}

export interface ClassroomContext {
  config: Config;
  store: Store;
  grader: Grader | null;
  readJson: (req: IncomingMessage, limit: number) => Promise<Record<string, unknown>>;
  clientIp: (req: IncomingMessage) => string;
}

/* ---------- Validation ---------- */

const OWNER_RE = /^[A-Za-z0-9_-]{32,64}$/;
const SPEC = { pins: 16, bits: 32, tests: 512, label: 40, name: 80 } as const;
const MAX_DUE = 4_102_444_800_000; // 2100-01-01
const maskOf = (bits: number) => (bits >= 32 ? 0xffffffff : 2 ** bits - 1);

function pin(raw: unknown): PinSpec {
  if (!v.isRecord(raw)) throw bad("bad_spec", "pins must be {label, bits}");
  const label = typeof raw.label === "string" ? raw.label : "";
  if (!label || label.length > SPEC.label || v.cleanText(label, SPEC.label) !== label)
    throw bad("bad_spec", `pin labels must be 1-${SPEC.label} plain characters`);
  return { label, bits: v.int(raw.bits, "spec", 1, SPEC.bits) };
}

export function testSpec(raw: unknown): TestSpec {
  if (!v.isRecord(raw)) throw bad("bad_spec", "spec must be {v, inputs, outputs, tests}");
  if (!Array.isArray(raw.inputs) || !Array.isArray(raw.outputs) || !Array.isArray(raw.tests))
    throw bad("bad_spec", "spec needs inputs[], outputs[] and tests[]");
  if (raw.inputs.length < 1 || raw.inputs.length > SPEC.pins || raw.outputs.length < 1 || raw.outputs.length > SPEC.pins)
    throw bad("bad_spec", `1-${SPEC.pins} inputs and outputs`);
  if (raw.tests.length < 1 || raw.tests.length > SPEC.tests) throw bad("bad_spec", `1-${SPEC.tests} tests`);
  const inputs = raw.inputs.map(pin);
  const outputs = raw.outputs.map(pin);
  const labels = [...inputs, ...outputs].map((p) => p.label);
  if (new Set(labels).size !== labels.length) throw bad("bad_spec", "pin labels must be unique");
  const value = (x: unknown, bits: number, nullable: boolean) => {
    if (nullable && (x === null || x === undefined)) return null;
    if (typeof x !== "number" || !Number.isInteger(x) || x < 0 || x > maskOf(bits))
      throw bad("bad_spec", "test values must fit their pin width");
    return x;
  };
  const tests: TestVector[] = raw.tests.map((t) => {
    if (!v.isRecord(t) || !v.isRecord(t.set) || !v.isRecord(t.expect)) throw bad("bad_spec", "tests must be {set, expect}");
    const set: Record<string, number> = {};
    for (const io of inputs) set[io.label] = value(t.set[io.label] ?? 0, io.bits, false)!;
    const expect: Record<string, number | null> = {};
    for (const io of outputs) expect[io.label] = value(t.expect[io.label], io.bits, true);
    const name = v.cleanText(t.name, SPEC.name);
    return name ? { name, set, expect } : { set, expect };
  });
  return { v: 1, inputs, outputs, tests };
}

function board(raw: unknown, L: Config["limits"]): Board {
  if (!v.isRecord(raw)) throw bad("bad_project", "project must be {root, circuits}");
  const { root } = v.circuits(raw.circuits, raw.root, L.maxParts);
  const text = JSON.stringify(raw.circuits);
  if (text.length > L.maxCircuitBytes)
    throw new HttpError(413, "too_large", `circuits must serialise to at most ${L.maxCircuitBytes} bytes`);
  return { root, circuits: JSON.parse(text) as Record<string, unknown> };
}

type PartLike = { id?: unknown; kind?: unknown; label?: unknown; props?: Record<string, unknown> };
const partsOf = (b: Board): PartLike[] => {
  const c = b.circuits[b.root] as { parts?: unknown } | undefined;
  return Array.isArray(c?.parts) ? (c.parts as PartLike[]) : [];
};

function lockedIds(raw: unknown, starter: Board): string[] {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw) || raw.length > 400) throw bad("bad_locked", "locked must be a list of part ids");
  const ids = new Set(partsOf(starter).map((p) => p.id));
  const out = [...new Set(raw)].map((id) => {
    if (typeof id !== "string" || !ids.has(id)) throw bad("bad_locked", "every locked id must be a part of the starter");
    return id;
  });
  return out;
}

/** Locked parts that were removed or changed (kind, label, width). The server checks this itself. */
export function brokenLocks(starter: Board, project: Board, locked: string[]): string[] {
  const before = new Map(partsOf(starter).map((p) => [p.id, p]));
  const after = new Map(partsOf(project).map((p) => [p.id, p]));
  const broken: string[] = [];
  for (const id of locked) {
    const a = before.get(id);
    if (!a) continue;
    const b = after.get(id);
    if (!b || b.kind !== a.kind || (b.label ?? "") !== (a.label ?? "") || JSON.stringify(Object.entries(b.props ?? {}).sort()) !== JSON.stringify(Object.entries(a.props ?? {}).sort()))
      broken.push(typeof a.label === "string" && a.label ? a.label : id);
  }
  return broken;
}

function due(raw: unknown, retainUntil?: number | null): number | null {
  if (raw === null || raw === undefined || raw === "") return null;
  const time = v.int(raw, "due", 0, MAX_DUE);
  if (retainUntil != null && time >= retainUntil) throw bad("due_after_retention", "The deadline must precede the class deletion date.");
  return time;
}

const finiteInt = (x: unknown, max = 1e12) =>
  typeof x === "number" && Number.isFinite(x) ? Math.max(0, Math.min(max, Math.round(x))) : 0;

/** Whatever a grader (or, without one, the client) said, cut down to a small, safe summary. */
export function summarise(raw: unknown, spec: TestSpec): GradeSummary {
  const r = v.isRecord(raw) ? raw : {};
  const tests = Array.isArray(r.tests) ? r.tests.slice(0, SPEC.tests) : [];
  const m = v.isRecord(r.metrics) ? r.metrics : {};
  const out: GradeSummary = {
    score: finiteInt(r.score, spec.tests.length),
    maxScore: spec.tests.length,
    tests: spec.tests.map((t, i) => {
      const got = v.isRecord(tests[i]) ? tests[i] : {};
      return { name: t.name ?? (v.cleanText(got.name, SPEC.name) || `#${i + 1}`), pass: got.pass === true };
    }),
    metrics: { gates: finiteInt(m.gates), ps: finiteInt(m.ps), parts: finiteInt(m.parts), wires: finiteInt(m.wires) },
  };
  if (Array.isArray(r.lockedBroken) && r.lockedBroken.length)
    out.lockedBroken = r.lockedBroken.slice(0, 32).map((x) => v.cleanText(x, SPEC.label) || "?");
  if (r.oscillating === true) out.oscillating = true;
  if (typeof r.error === "string") out.error = v.cleanText(r.error, 40) || "error";
  // The score is never more than the passing tests, whatever the grader claims.
  out.score = Math.min(out.score, out.tests.filter((t) => t.pass).length);
  return out;
}

/** CSV cells: quoted, and never a formula (=, +, -, @ at the start would run in a spreadsheet). */
export function csvCell(x: unknown): string {
  let s = x === null || x === undefined ? "" : String(x);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) || s !== s.trim() ? `"${s.replaceAll('"', '""')}"` : s;
}

/* ---------- The routes ---------- */

export function createClassroom(ctx: ClassroomContext) {
  const { config, store } = ctx;
  const L = config.limits;
  const now = () => config.now();
  const cs = new ClassStore(store);
  const creates = new TokenBuckets(L.createsPerHour, L.createsPerHour / 3600, 50_000, config.now);
  const submits = new TokenBuckets(6, L.submitsPerMinute / 60, 50_000, config.now);

  const limited = (wait: number) => {
    if (wait > 0)
      throw Object.assign(new HttpError(429, "rate_limited", "slow down"), {
        headers: { "retry-after": String(wait) },
      });
  };

  const school = (req: IncomingMessage) => schoolIdentity(req, config.classroomProxyKey);

  function ownerHash(req: IncomingMessage, required: true): string;
  function ownerHash(req: IncomingMessage, required: boolean): string | null;
  function ownerHash(req: IncomingMessage, required: boolean): string | null {
    const identity = school(req);
    if (identity) {
      if (!identity.teacher) throw new HttpError(403, "teacher_required", "Only an instructor can manage a class.");
      return identity.owner;
    }
    const h = req.headers["x-forge-owner"];
    const t = Array.isArray(h) ? h[0] : h;
    if (!t) {
      if (required) throw new HttpError(401, "owner_required", "send X-Forge-Owner");
      return null;
    }
    if (!OWNER_RE.test(t)) throw new HttpError(401, "bad_owner", "malformed owner token");
    const principal = cs.principal(hashOwner(t));
    if (!principal) throw new HttpError(401, "revoked_owner", "This teacher key has been replaced.");
    return principal;
  }

  const same = (a: string, b: string) =>
    a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

  /** The class, only for its owner. Anyone else gets the same 404 as a class that doesn't exist. */
  const ownClass = (req: IncomingMessage, rawId: string): ClassRecord => {
    const owner = ownerHash(req, true);
    if (!CLASS_ID_RE.test(rawId)) throw new HttpError(404, "not_found");
    const c = cs.classes.get(rawId);
    if (!c || !same(c.owner, owner)) throw new HttpError(404, "not_found");
    return c;
  };

  const assignmentCode = (raw: string) => {
    const c = raw.toUpperCase();
    if (!ASSIGNMENT_RE.test(c) || !cs.assignments.has(c)) throw new HttpError(404, "not_found");
    return c;
  };

  const ownAssignment = (req: IncomingMessage, raw: string) => {
    const c = assignmentCode(raw);
    const a = cs.assignments.get(c)!;
    ownClass(req, a.classId);
    return a;
  };

  const resultsVisible = (a: AssignmentMeta) => a.showResults || (a.due !== null && now() > a.due);

  const classInfo = (c: ClassRecord) => ({
    id: c.id,
    name: c.name,
    joinCode: c.joinCode,
    createdAt: c.createdAt,
    retainUntil: c.retainUntil ?? null,
    students: Object.keys(c.students).length,
    assignments: cs.assignmentsOf(c.id).length,
  });

  const teacherSummary = (a: AssignmentMeta) => {
    const subs = [...cs.submissionsOf(a.code).values()];
    return {
      code: a.code,
      classId: a.classId,
      title: a.title,
      instructions: a.instructions,
      due: a.due,
      showResults: a.showResults,
      privateTests: !!a.privateTests,
      locked: a.locked,
      tests: a.spec.tests.length,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
      submitted: subs.length,
      allPassing: subs.filter((s) => s.result && s.result.maxScore > 0 && s.result.score === s.result.maxScore).length,
    };
  };

  const mineView = (a: AssignmentMeta, s: SubmissionMeta | undefined) => {
    if (!s) return null;
    const visible = resultsVisible(a);
    // A named test or per-row verdict can disclose a private answer, even after release.
    const result = visible && s.result
      ? a.privateTests
        ? { score: s.result.score, maxScore: s.result.maxScore, metrics: s.result.metrics, tests: [] }
        : s.result
      : null;
    return { at: s.at, count: s.count, verified: s.verified, result, resultHidden: !visible };
  };

  const studentIn = (c: ClassRecord, req: IncomingMessage) => {
    const identity = school(req);
    if (identity) return studentId(c.id, identity.device);
    const h = req.headers["x-forge-device"];
    const d = Array.isArray(h) ? h[0] : h;
    try {
      return d ? studentId(c.id, hashDevice(v.device(d))) : null;
    } catch {
      return null;
    }
  };

  /** Join (or rename in) a class. Capacity is checked only for newcomers. */
  const enrol = async (c: ClassRecord, dev: string, name: string) => {
    const sid = studentId(c.id, dev);
    const prev = c.students[sid];
    if (!prev && Object.keys(c.students).length >= L.studentsPerClass)
      throw new HttpError(507, "class_full", `at most ${L.studentsPerClass} students per class`);
    if (!prev || prev.name !== name) {
      c.students[sid] = { name, joinedAt: prev?.joinedAt ?? now(), dev };
      await cs.putClass(c);
    }
    return sid;
  };

  const studentName = (raw: unknown) => {
    const name = v.displayName(raw);
    if (!name) throw bad("bad_name", "a name is required (max 24 chars)");
    return name;
  };

  /* ----- Handlers ----- */

  async function createClass(req: IncomingMessage): Promise<Reply> {
    const body = await ctx.readJson(req, 2_048);
    const existing = ownerHash(req, false);
    limited(creates.take(ctx.clientIp(req)));
    if (cs.classes.size >= L.maxClasses) throw new HttpError(507, "storage_full", "too many classes");
    const name = v.cleanText(body.name, 60) || "Class";
    const retainUntil = body.retainUntil == null ? null : v.int(body.retainUntil, "retention", now() + 1, MAX_DUE);
    const token = existing ? null : newOwnerToken();
    let id = newClassId();
    while (cs.classes.has(id)) id = newClassId();
    const rec: ClassRecord = {
      id,
      name,
      joinCode: cs.uniqueJoinCode(),
      retainUntil,
      owner: existing ?? hashOwner(token!),
      createdAt: now(),
      students: {},
    };
    await cs.putClass(rec);
    // The token is shown exactly once, to the browser that will keep it.
    return { status: 201, body: { class: classInfo(rec), ...(token ? { ownerToken: token } : {}) } };
  }

  async function rotateKey(req: IncomingMessage): Promise<Reply> {
    if (school(req)) throw new HttpError(403, "managed_identity");
    ownerHash(req, true);
    const body = await ctx.readJson(req, 1024);
    if (body.confirm !== true) throw bad("confirm_rotation", "Confirm that the previous teacher key should be revoked.");
    const token = newOwnerToken();
    const current = hashOwner(String(req.headers["x-forge-owner"]));
    if (!await cs.rotate(current, hashOwner(token))) throw new HttpError(404, "not_found");
    return { status: 200, body: { ownerToken: token } };
  }

  function listClasses(req: IncomingMessage): Reply {
    const owner = ownerHash(req, true);
    const classes = cs
      .ownedBy(owner)
      .sort((a, b) => b.createdAt - a.createdAt)
      .map(classInfo);
    return { status: 200, body: { classes } };
  }

  function getClass(req: IncomingMessage, id: string): Reply {
    const c = ownClass(req, id);
    return {
      status: 200,
      body: {
        ...classInfo(c),
        assignments: cs.assignmentsOf(c.id).map(teacherSummary),
        roster: Object.entries(c.students)
          .map(([sid, s]) => ({ sid, name: s.name, joinedAt: s.joinedAt }))
          .sort((a, b) => a.name.localeCompare(b.name)),
      },
    };
  }

  async function createAssignment(req: IncomingMessage, classId: string): Promise<Reply> {
    const c = ownClass(req, classId);
    const body = await ctx.readJson(req, L.maxCircuitBytes + 200_000);
    limited(creates.take(ctx.clientIp(req)));
    if (cs.assignmentsOf(c.id).length >= L.assignmentsPerClass)
      throw new HttpError(507, "class_full", `at most ${L.assignmentsPerClass} assignments per class`);
    const title = v.cleanText(body.title, 80);
    if (!title) throw bad("bad_title", "title is required (max 80 chars)");
    if (body.privateTests !== undefined && typeof body.privateTests !== "boolean") throw bad("bad_private", "privateTests must be a boolean");
    if (body.privateTests && !ctx.grader) throw new HttpError(409, "grader_required", "Private tests require a server grader.");
    const starter = board(body.starter, L);
    const rec: AssignmentRecord = {
      code: cs.uniqueAssignmentCode(),
      classId: c.id,
      title,
      instructions: v.cleanText(body.instructions, 4_000, true),
      starter,
      locked: lockedIds(body.locked, starter),
      spec: testSpec(body.spec),
      due: due(body.due, c.retainUntil),
      showResults: body.showResults !== false,
      privateTests: body.privateTests === true,
      createdAt: now(),
      updatedAt: now(),
    };
    await cs.putAssignment(rec);
    return { status: 201, body: teacherSummary(rec) };
  }

  // A first submission and a rubric edit touch different files. Serialize the whole
  // read/grade/write operation per assignment, after the request body has arrived.
  const pendingWrites = new Map<string, Promise<Reply>>();
  async function writeAssignment(code: string, change: (record: AssignmentRecord) => Promise<Reply>) {
    const run = async () => change((await cs.getAssignment(code))!);
    const previous = pendingWrites.get(code);
    // A rejected edit must not prevent the next student from submitting.
    const next = previous ? previous.then(run, run) : run();
    pendingWrites.set(code, next);
    try {
      return await next;
    } finally {
      if (pendingWrites.get(code) === next) pendingWrites.delete(code);
    }
  }

  async function updateAssignment(req: IncomingMessage, raw: string): Promise<Reply> {
    const meta = ownAssignment(req, raw);
    const body = await ctx.readJson(req, L.maxCircuitBytes + 200_000);
    return writeAssignment(meta.code, async (current) => {
      const rec = { ...current };
      if (body.privateTests !== undefined && body.privateTests !== !!current.privateTests)
        throw new HttpError(409, "privacy_locked", "Create a new assignment to change test visibility.");
      if (body.title !== undefined) {
        const title = v.cleanText(body.title, 80);
        if (!title) throw bad("bad_title", "title is required (max 80 chars)");
        rec.title = title;
      }
      if (body.instructions !== undefined) rec.instructions = v.cleanText(body.instructions, 4_000, true);
      if (body.starter !== undefined) rec.starter = board(body.starter, L);
      if (body.locked !== undefined || body.starter !== undefined)
        rec.locked = lockedIds(body.locked ?? rec.locked.filter((id) => partsOf(rec.starter).some((p) => p.id === id)), rec.starter);
      if (body.spec !== undefined) rec.spec = testSpec(body.spec);
      if (body.due !== undefined) rec.due = due(body.due, cs.classes.get(rec.classId)?.retainUntil);
      if (body.showResults !== undefined) {
        if (typeof body.showResults !== "boolean") throw bad("bad_showResults", "showResults must be a boolean");
        rec.showResults = body.showResults;
      }
      if (
        cs.submissionsOf(rec.code).size > 0 &&
        (!isDeepStrictEqual(rec.spec, current.spec) ||
          !isDeepStrictEqual(rec.starter, current.starter) ||
          !isDeepStrictEqual(new Set(rec.locked), new Set(current.locked)))
      ) {
        throw new HttpError(
          409,
          "rubric_locked",
          "Students have already submitted work. Create a new assignment to change the tests, starter board or locked parts.",
        );
      }
      if (cs.submissionsOf(rec.code).size > 0) {
        rec.starter = current.starter;
        rec.locked = current.locked;
        rec.spec = current.spec;
      }
      rec.updatedAt = now();
      await cs.putAssignment(rec);
      return { status: 200, body: teacherSummary(rec) };
    });
  }

  async function getAssignment(req: IncomingMessage, raw: string): Promise<Reply> {
    const code = assignmentCode(raw);
    const rec = (await cs.getAssignment(code))!;
    const c = cs.classes.get(rec.classId)!;
    const sid = studentIn(c, req);
    return {
      status: 200,
      body: {
        code,
        title: rec.title,
        instructions: rec.instructions,
        className: c.name,
        starter: rec.starter,
        locked: rec.locked,
        spec: rec.privateTests ? null : rec.spec,
        privateTests: !!rec.privateTests,
        retainUntil: c.retainUntil ?? null,
        due: rec.due,
        showResults: rec.showResults,
        open: rec.due === null || now() <= rec.due,
        now: now(),
        mine: sid ? mineView(rec, cs.submissionsOf(code).get(sid)) : null,
      },
    };
  }

  async function getMine(req: IncomingMessage, raw: string): Promise<Reply> {
    const code = assignmentCode(raw);
    const a = cs.assignments.get(code)!;
    const sid = studentIn(cs.classes.get(a.classId)!, req);
    if (!sid) throw new HttpError(401, "device_required", "send X-Forge-Device");
    const rec = await cs.getSubmission(code, sid);
    if (!rec) throw new HttpError(404, "no_submission");
    return { status: 200, body: { ...mineView(a, rec), project: rec.project } };
  }

  async function join(req: IncomingMessage): Promise<Reply> {
    const body = await ctx.readJson(req, 1_024);
    const dev = school(req)?.device ?? hashDevice(v.device(body.device));
    const name = studentName(body.name);
    const raw = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
    const id = JOIN_RE.test(raw) ? cs.joinCodes.get(raw) : undefined;
    const c = id ? cs.classes.get(id) : undefined;
    if (!c) throw new HttpError(404, "not_found", "no class with that code");
    await enrol(c, dev, name);
    return {
      status: 200,
      body: {
        class: { name: c.name },
        assignments: cs.assignmentsOf(c.id).map((a) => ({
          code: a.code,
          title: a.title,
          due: a.due,
          open: a.due === null || now() <= a.due,
        })),
      },
    };
  }

  async function submit(req: IncomingMessage, raw: string): Promise<Reply> {
    const code = assignmentCode(raw);
    const body = await ctx.readJson(req, L.maxCircuitBytes + 8_192);
    const dev = school(req)?.device ?? hashDevice(v.device(body.device));
    const name = studentName(body.name);
    limited(submits.take(dev));
    const receivedAt = now();
    return writeAssignment(code, async (rec) => {
      if (rec.due !== null && receivedAt > rec.due)
        throw new HttpError(409, "past_due", "the due date has passed");
      if (rec.privateTests && !ctx.grader) throw new HttpError(503, "grader_required", "Private grading is unavailable. Try again later.");
      const project = board(body.project, L);
      const c = cs.classes.get(rec.classId)!;
      const sid = studentId(c.id, dev);
      const prev = cs.submissionsOf(code).get(sid);
      if (!prev && cs.submissionCount >= L.maxSubmissions)
        throw new HttpError(507, "storage_full", "submissions are full");
      await enrol(c, dev, name);

      let result: GradeSummary | null;
      let verified = false;
      let simulatorVersion: string | undefined;
      if (ctx.grader) {
        try {
          const graded = await ctx.grader(
            { main: project.root, circuits: project.circuits, name: rec.title },
            rec.spec,
            { locked: rec.locked, starter: { main: rec.starter.root, circuits: rec.starter.circuits } },
          );
          result = summarise(graded, rec.spec);
          verified = true;
          if (v.isRecord(graded) && typeof graded.simulatorVersion === "string") {
            simulatorVersion = v.cleanText(graded.simulatorVersion, 100);
          }
        } catch {
          // An infrastructure failure must never replace a student's earlier valid grade.
          throw new HttpError(503, "grade_failed", "The grader could not check this board. Your previous submission is unchanged.");
        }
      } else {
        // No grader on this server: keep what the browser measured, clearly marked as unverified.
        result = body.claimed === undefined ? null : summarise(body.claimed, rec.spec);
      }
      if (result?.error === "budget")
        throw new HttpError(503, "grade_budget", "The simulator reached its work limit. This attempt is inconclusive and your previous submission is unchanged.");
      const broken = brokenLocks(rec.starter, project, rec.locked);
      if (result && broken.length) result = { ...result, score: 0, lockedBroken: broken };

      const sub = {
        sid, name, at: receivedAt, count: (prev?.count ?? 0) + 1, verified, result, project,
        testVersion: testVersion(rec), ...(simulatorVersion && { simulatorVersion }),
      };
      await cs.putSubmission(code, sub);
      return { status: 200, body: { submission: mineView(rec, sub) } };
    });
  }

  function submissions(req: IncomingMessage, raw: string): Reply {
    const a = ownAssignment(req, raw);
    const c = cs.classes.get(a.classId)!;
    const subs = cs.submissionsOf(a.code);
    const rows = Object.entries(c.students)
      .map(([sid, s]) => {
        const sub = subs.get(sid);
        return sub
          ? { sid, name: sub.name || s.name, at: sub.at, count: sub.count, verified: sub.verified, result: sub.result,
              testVersion: sub.testVersion, simulatorVersion: sub.simulatorVersion }
          : { sid, name: s.name, at: null, count: 0, verified: false, result: null };
      })
      .sort((x, y) => x.name.localeCompare(y.name) || x.sid.localeCompare(y.sid));
    return {
      status: 200,
      body: {
        assignment: teacherSummary(a),
        class: classInfo(c),
        tests: a.spec.tests.map((t, i) => ({
          name: t.name ?? (a.spec.inputs.map((io) => `${io.label}=${t.set[io.label] ?? 0}`).join(" ") || `#${i + 1}`),
        })),
        spec: a.spec,
        rows,
      },
    };
  }

  async function submission(req: IncomingMessage, raw: string, rawSid: string): Promise<Reply> {
    const a = ownAssignment(req, raw);
    if (!SID_RE.test(rawSid)) throw new HttpError(404, "not_found");
    const rec = await cs.getSubmission(a.code, rawSid);
    if (!rec) throw new HttpError(404, "not_found");
    return { status: 200, body: rec };
  }

  async function replay(req: IncomingMessage, raw: string, sid: string): Promise<Reply> {
    const meta = ownAssignment(req, raw);
    if (!SID_RE.test(sid)) throw new HttpError(404, "not_found");
    const record = await cs.getSubmission(meta.code, sid);
    if (!record) throw new HttpError(404, "not_found");
    const assignment = (await cs.getAssignment(meta.code))!;
    if (!record.verified || !record.simulatorVersion || record.testVersion !== testVersion(assignment))
      throw new HttpError(409, "missing_evidence", "No verified rubric and simulator version are available for this attempt.");
    const { spec, starter, locked } = assignment;
    return {
      status: 200,
      body: {
        format: REPLAY_FORMAT, simulatorVersion: record.simulatorVersion, projectVersion: contentVersion(record.project),
        testVersion: record.testVersion, spec, starter, locked, project: record.project, result: record.result,
      },
    };
  }

  function exportCsv(req: IncomingMessage, raw: string): Reply {
    const r = submissions(req, raw).body as ReturnType<typeof submissions>["body"] & {
      tests: { name: string }[];
      rows: { name: string; at: number | null; count: number; verified: boolean; result: GradeSummary | null }[];
      assignment: { title: string; code: string };
    };
    const head = ["student", "submitted_at", "attempts", "score", "max_score", "gates", "ps", "verified", ...r.tests.map((t) => t.name)];
    const lines = [head.map(csvCell).join(",")];
    for (const row of r.rows) {
      const res = row.result;
      lines.push(
        [
          row.name,
          row.at === null ? "" : new Date(row.at).toISOString(),
          row.count,
          res ? res.score : "",
          res ? res.maxScore : "",
          res ? res.metrics.gates : "",
          res ? res.metrics.ps : "",
          row.at === null ? "" : row.verified ? "yes" : "no",
          ...r.tests.map((_, i) => (res ? (res.tests[i]?.pass ? 1 : 0) : "")),
        ]
          .map(csvCell)
          .join(","),
      );
    }
    const file = `${r.assignment.title.replace(/[^\p{L}\p{N} _-]+/gu, "").trim().slice(0, 60) || "assignment"}-${r.assignment.code}.csv`;
    return {
      status: 200,
      body: `﻿${lines.join("\r\n")}\r\n`,
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="${file.replaceAll('"', "")}"`,
      },
    };
  }

  /* ----- Dispatch: /api/classes…, /api/assignments…, /api/join ----- */

  async function dispatch(method: string, parts: string[], req: IncomingMessage): Promise<Reply | null> {
    const identity = school(req);
    if (identity && req.headers.origin && (config.corsOrigins === "*" || !config.corsOrigins.includes(req.headers.origin))) {
      throw new HttpError(403, "origin_denied");
    }
    const [, a, b, c, d] = parts;
    if (parts.length > 5) return null;
    if (a === "classes") {
      if (b === "session" && !c && method === "GET")
        return { status: 200, body: { managed: !!identity, teacher: identity?.teacher ?? true } };
      if (b === "rotate-key" && !c && method === "POST") return rotateKey(req);
      if (!b && method === "POST") return createClass(req);
      if (!b && method === "GET") return listClasses(req);
      if (b && !c && method === "GET") return getClass(req, b);
      if (b && c === "assignments" && !d && method === "POST") return createAssignment(req, b);
      if (b && c === "assignments" && !d && method === "GET") {
        const k = ownClass(req, b);
        return { status: 200, body: { assignments: cs.assignmentsOf(k.id).map(teacherSummary) } };
      }
    }
    if (a === "join" && !b && method === "POST") return join(req);
    if (a === "assignments" && b) {
      if (!c && method === "GET") return getAssignment(req, b);
      if (!c && method === "PUT") return updateAssignment(req, b);
      if (c === "submit" && !d && method === "POST") return submit(req, b);
      if (c === "mine" && !d && method === "GET") return getMine(req, b);
      if (c === "submissions" && !d && method === "GET") return submissions(req, b);
      if (c === "replay" && d && method === "GET") return replay(req, b, d);
      if (c === "submissions" && d && method === "GET") return submission(req, b, d);
      if (c === "export.csv" && !d && method === "GET") return exportCsv(req, b);
    }
    return null;
  }

  // Honor the teacher's retention date even without a new request. Wait for
  // pending writers and pause new requests before retiring a class on disk.
  const active = new Set<Promise<Reply | null>>();
  let purging: Promise<void> | undefined;
  function sweep() {
    if (purging) return purging;
    if (now() < cs.nextExpiration) return;
    purging = Promise.allSettled(active).then(() => cs.expire(now())).finally(() => { purging = undefined; });
    return purging;
  }
  async function route(method: string, parts: string[], req: IncomingMessage) {
    if (purging || now() >= cs.nextExpiration) await sweep();
    const task = dispatch(method, parts, req);
    active.add(task);
    try { return await task; }
    finally { active.delete(task); }
  }
  let timer: ReturnType<typeof setInterval> | undefined;
  return {
    route,
    async load() {
      await cs.load();
      await sweep();
      timer = setInterval(() => { void sweep()?.catch(() => console.error("Classroom expiration failed. Retrying in one minute.")); }, 60_000);
      timer.unref();
    },
    async close() {
      clearInterval(timer);
      await Promise.allSettled(active);
      await purging;
    },
    data: cs,
  };
}
