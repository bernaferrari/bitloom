import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp, type App } from "./app.js";
import { brokenLocks, csvCell, summarise, testSpec, type Grader } from "./classroom.js";
import { configFromEnv, type Config } from "./config.js";
import { loadGrader } from "./grader.js";

const STUDENT_A = "aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa";
const STUDENT_B = "bbbbbbbb-2222-4222-8222-bbbbbbbbbbbb";

let dir: string;
let app: App;
let server: Server;
let base: string;
let clock = 1_800_000_000_000;

async function boot(grader: Grader | null = stubGrader, overrides: Partial<Config> = {}) {
  const cfg = configFromEnv(
    { FORGE_DATA_DIR: dir },
    {
      readRate: { capacity: 1000, perSecond: 100 },
      writeRate: { capacity: 1000, perSecond: 100 },
      now: () => clock,
      ...overrides,
    },
  );
  app = await createApp(cfg, { grader });
  server = createServer(app.handler);
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

async function shutdown() {
  await new Promise<void>((r) => server.close(() => r()));
  server.closeAllConnections();
  await app.close();
}

async function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
  const res = await fetch(base + path, {
    method,
    headers: body === undefined ? headers : { "content-type": "application/json", ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await res.text();
  let parsed: any = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = text;
  }
  return { status: res.status, headers: res.headers, body: parsed, text };
}

/* A real AND board: switches A, B → AND → light Y. */
const part = (id: string, kind: string, x: number, y: number, label?: string, extra: Record<string, unknown> = {}) => ({
  id,
  kind,
  x,
  y,
  rot: 0,
  props: {},
  ...(label ? { label } : {}),
  ...extra,
});
const io = [part("a", "switch", 0, 0, "A", { locked: true }), part("b", "switch", 0, 4, "B", { locked: true }), part("y", "led", 20, 2, "Y", { locked: true })];
const starter = { root: "main", circuits: { main: { id: "main", name: "Main", parts: io, wires: [], notes: [] } } };
const wire = (id: string, fp: string, fpin: string, tp: string, tpin: string) => ({ id, from: { part: fp, pin: fpin }, to: { part: tp, pin: tpin } });
const solved = (kind = "and") => ({
  root: "main",
  circuits: {
    main: {
      id: "main",
      name: "Main",
      parts: [...io, part("g", kind, 8, 1)],
      wires: [wire("w1", "a", "o", "g", "i0"), wire("w2", "b", "o", "g", "i1"), wire("w3", "g", "o", "y", "i")],
      notes: [],
    },
  },
});
const andSpec = {
  v: 1,
  inputs: [
    { label: "A", bits: 1 },
    { label: "B", bits: 1 },
  ],
  outputs: [{ label: "Y", bits: 1 }],
  tests: [0, 1, 2, 3].map((n) => ({ set: { A: n >> 1, B: n & 1 }, expect: { Y: n === 3 ? 1 : 0 } })),
};

/** Passes a test when the board has a part of kind "and"; enough to tell grading happened here. */
const stubGrader: Grader = (project, spec) => {
  const main = project.circuits[project.main] as { parts: { kind: string }[] };
  const ok = main.parts.some((p) => p.kind === "and");
  return {
    score: ok ? spec.tests.length : 1,
    maxScore: spec.tests.length,
    tests: spec.tests.map((_, i) => ({ name: `t${i}`, pass: ok || i === 0 })),
    metrics: { gates: ok ? 1 : 0, ps: ok ? 12 : 0, parts: main.parts.length, wires: 0 },
  };
};

async function makeClass(name = "Period 3") {
  const r = await call("POST", "/api/classes", { name });
  expect(r.status).toBe(201);
  return { token: r.body.ownerToken as string, cls: r.body.class };
}

async function makeAssignment(token: string, classId: string, extra: Record<string, unknown> = {}) {
  const r = await call(
    "POST",
    `/api/classes/${classId}/assignments`,
    { title: "AND from scratch", instructions: "Light Y only when A and B are both on.", starter, locked: ["a", "b", "y"], spec: andSpec, ...extra },
    { "x-forge-owner": token },
  );
  expect(r.status).toBe(201);
  return r.body;
}

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "forge-class-"));
  clock = 1_800_000_000_000;
});
afterEach(async () => {
  await shutdown();
  await rm(dir, { recursive: true, force: true });
});

describe("classes", () => {
  beforeEach(() => boot());

  it("mints an owner token once and reuses it for more classes", async () => {
    const { token, cls } = await makeClass();
    expect(token).toMatch(/^[A-Za-z0-9_-]{32}$/);
    expect(cls.joinCode).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
    const second = await call("POST", "/api/classes", { name: "Period 4" }, { "x-forge-owner": token });
    expect(second.status).toBe(201);
    expect(second.body.ownerToken).toBeUndefined();
    const list = await call("GET", "/api/classes", undefined, { "x-forge-owner": token });
    expect(list.body.classes.map((c: { name: string }) => c.name).sort()).toEqual(["Period 3", "Period 4"]);
  });

  it("hides a class from anyone without its token", async () => {
    const { cls } = await makeClass();
    expect((await call("GET", `/api/classes/${cls.id}`)).status).toBe(401);
    const other = await makeClass("Other");
    expect((await call("GET", `/api/classes/${cls.id}`, undefined, { "x-forge-owner": other.token })).status).toBe(404);
    expect((await call("GET", "/api/classes", undefined, { "x-forge-owner": "short" })).status).toBe(401);
  });

  it("never stores the token itself", async () => {
    const { token, cls } = await makeClass();
    await app.close();
    const file = await readFile(join(dir, "classes", `${cls.id}.json`), "utf8");
    expect(file).not.toContain(token);
    expect(JSON.parse(file).owner).toMatch(/^[a-f0-9]{40}$/);
  });
});

describe("assignments", () => {
  beforeEach(() => boot());

  it("creates, lists and updates an assignment", async () => {
    const { token, cls } = await makeClass();
    const a = await makeAssignment(token, cls.id, { due: clock + 86_400_000 });
    expect(a.code).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
    expect(a.tests).toBe(4);
    const list = await call("GET", `/api/classes/${cls.id}/assignments`, undefined, { "x-forge-owner": token });
    expect(list.body.assignments).toHaveLength(1);
    const up = await call("PUT", `/api/assignments/${a.code}`, { title: "AND, renamed", showResults: false }, { "x-forge-owner": token });
    expect(up.status).toBe(200);
    expect(up.body).toMatchObject({ title: "AND, renamed", showResults: false });
    expect((await call("PUT", `/api/assignments/${a.code}`, { title: "x" })).status).toBe(401);
  });

  it("keeps graded work and CSV columns tied to the original tests, starter and locks", async () => {
    const { token, cls } = await makeClass();
    const assignment = await makeAssignment(token, cls.id);
    const path = `/api/assignments/${assignment.code}`;
    const owner = { "x-forge-owner": token };
    const spec = { ...andSpec, tests: andSpec.tests.map((test, i) => ({ ...test, name: `Case ${i}` })) };
    expect((await call("PUT", path, { spec }, owner)).status).toBe(200);
    const attempt = await call("POST", `${path}/submit`, { device: STUDENT_A, name: "Ana", project: solved("or") });
    expect(attempt.body.submission.result.score).toBe(1);
    const csv = await call("GET", `${path}/export.csv`, undefined, owner);
    expect(csv.text).toContain("Case 0,Case 1,Case 2,Case 3");
    await shutdown();
    await boot();
    for (const patch of [
      { spec: { ...spec, tests: [...spec.tests].reverse() } },
      { spec: { ...spec, tests: spec.tests.slice(1) } },
      { locked: ["a", "y"] },
      { starter: solved() },
    ]) {
      const response = await call("PUT", path, { ...patch, title: "Should not be saved" }, owner);
      expect(response.status).toBe(409);
      expect(response.body).toMatchObject({ error: "rubric_locked", message: expect.stringContaining("new assignment") });
    }
    expect((await call("GET", path)).body.title).toBe("AND from scratch");
    const metadata = { title: "Lab 1", instructions: "Use two gates", due: clock + 1000, showResults: false };
    const sameRubric = { spec, locked: ["y", "a", "b"], starter: { circuits: starter.circuits, root: starter.root } };
    const accepted = await call("PUT", path, { ...metadata, ...sameRubric }, owner);
    expect(accepted.status).toBe(200);
    expect(accepted.body).toMatchObject(metadata);
    expect((await call("GET", `${path}/export.csv`, undefined, owner)).text).toBe(csv.text);
  });

  it("validates everything it stores", async () => {
    const { token, cls } = await makeClass();
    const post = (body: Record<string, unknown>) =>
      call("POST", `/api/classes/${cls.id}/assignments`, { title: "T", starter, spec: andSpec, ...body }, { "x-forge-owner": token });
    expect((await post({ title: "" })).body.error).toBe("bad_title");
    expect((await post({ locked: ["nope"] })).body.error).toBe("bad_locked");
    expect((await post({ spec: { ...andSpec, tests: [] } })).body.error).toBe("bad_spec");
    expect((await post({ spec: { ...andSpec, tests: [{ set: { A: 2 }, expect: { Y: 0 } }] } })).body.error).toBe("bad_spec");
    expect((await post({ starter: { root: "x", circuits: {} } })).body.error).toBe("bad_circuits");
    expect((await post({ due: "tomorrow" })).body.error).toBe("bad_due");
    const tooBig = { root: "main", circuits: { main: { ...starter.circuits.main, parts: Array.from({ length: 401 }, (_, i) => part(`p${i}`, "and", i, 0)) } } };
    expect((await post({ starter: tooBig })).status).toBe(413);
    const clean = await post({ title: "<b>AND</b>‮", instructions: "line one\n\n\n\nline two" });
    expect(clean.body.title).toBe("bAND/b");
    expect(clean.body.instructions).toBe("line one\n\nline two");
  });

  it("shows students the starter and spec, but no other student's work", async () => {
    const { token, cls } = await makeClass();
    const a = await makeAssignment(token, cls.id);
    const view = await call("GET", `/api/assignments/${a.code.toLowerCase()}`, undefined, { "x-forge-device": STUDENT_A });
    expect(view.status).toBe(200);
    expect(view.body).toMatchObject({ title: "AND from scratch", className: "Period 3", locked: ["a", "b", "y"], open: true, mine: null });
    expect(view.body.starter.root).toBe("main");
    expect(JSON.stringify(view.body)).not.toContain(cls.id);
    expect((await call("GET", "/api/assignments/NOTACODE")).status).toBe(404);
  });
});

describe("concurrent classroom writes", () => {
  it("orders a rubric change and repeat attempt behind the first grading operation", async () => {
    let start!: () => void, finish!: () => void;
    const grading = new Promise<void>(resolve => { start = resolve; });
    const released = new Promise<void>(resolve => { finish = resolve; });
    await boot(async (...args) => {
      start();
      await released;
      return stubGrader(...args);
    });
    const { token, cls } = await makeClass();
    const first = await makeAssignment(token, cls.id);
    const other = await makeAssignment(token, cls.id);
    const path = `/api/assignments/${first.code}`;
    const owner = { "x-forge-owner": token };
    const submit = (kind: string) => call("POST", `${path}/submit`, { device: STUDENT_A, name: "Ana", project: solved(kind) });
    const attempt = submit("or");
    await grading;
    const change = call("PUT", path, { locked: [] }, owner);
    const retry = submit("and");
    try {
      // A different assignment must remain editable even while the first grader is blocked.
      expect((await call("PUT", `/api/assignments/${other.code}`, { locked: [] }, owner)).status).toBe(200);
    } finally {
      finish();
    }
    expect((await attempt).body.submission.count).toBe(1);
    expect((await change).status).toBe(409);
    expect((await retry).body.submission).toMatchObject({ count: 2, result: { score: 4 } });
    expect((await call("GET", path)).body.locked).toEqual(["a", "b", "y"]);
  });
});

describe("join, submit and the dashboard", () => {
  beforeEach(() => boot());

  it("joins by class code and lists the class's assignments", async () => {
    const { token, cls } = await makeClass();
    await makeAssignment(token, cls.id);
    const j = await call("POST", "/api/join", { code: cls.joinCode.toLowerCase(), device: STUDENT_A, name: "Ana" });
    expect(j.status).toBe(200);
    expect(j.body.class.name).toBe("Period 3");
    expect(j.body.assignments).toHaveLength(1);
    expect((await call("POST", "/api/join", { code: "ZZZZZZ", device: STUDENT_A, name: "Ana" })).status).toBe(404);
    expect((await call("POST", "/api/join", { code: cls.joinCode, device: STUDENT_A, name: "  " })).body.error).toBe("bad_name");
    const detail = await call("GET", `/api/classes/${cls.id}`, undefined, { "x-forge-owner": token });
    expect(detail.body.roster.map((s: { name: string }) => s.name)).toEqual(["Ana"]);
  });

  it("grades on the server and ignores a claimed score", async () => {
    const { token, cls } = await makeClass();
    const a = await makeAssignment(token, cls.id);
    const fake = { score: 4, maxScore: 4, tests: andSpec.tests.map(() => ({ pass: true })) };
    const wrong = await call("POST", `/api/assignments/${a.code}/submit`, { device: STUDENT_A, name: "Ana", project: solved("or"), claimed: fake });
    expect(wrong.status).toBe(200);
    expect(wrong.body.submission).toMatchObject({ count: 1, verified: true, resultHidden: false });
    expect(wrong.body.submission.result.score).toBe(1);
    clock += 60_000;
    const right = await call("POST", `/api/assignments/${a.code}/submit`, { device: STUDENT_A, name: "Ana", project: solved() });
    expect(right.body.submission).toMatchObject({ count: 2 });
    expect(right.body.submission.result).toMatchObject({ score: 4, maxScore: 4, metrics: { gates: 1, ps: 12 } });
    const mine = await call("GET", `/api/assignments/${a.code}/mine`, undefined, { "x-forge-device": STUDENT_A });
    expect(mine.body.project.circuits.main.parts).toHaveLength(4);
    expect((await call("GET", `/api/assignments/${a.code}/mine`, undefined, { "x-forge-device": STUDENT_B })).status).toBe(404);
  });

  it("scores zero when a locked part was removed or changed", async () => {
    const { token, cls } = await makeClass();
    const a = await makeAssignment(token, cls.id);
    const tampered = solved();
    tampered.circuits.main.parts = tampered.circuits.main.parts.map((p) => (p.id === "y" ? { ...p, label: "Q" } : p));
    const r = await call("POST", `/api/assignments/${a.code}/submit`, { device: STUDENT_A, name: "Ana", project: tampered });
    expect(r.body.submission.result).toMatchObject({ score: 0, lockedBroken: ["Y"] });
  });

  it("hides results until the due date when the teacher asks", async () => {
    const { token, cls } = await makeClass();
    const a = await makeAssignment(token, cls.id, { showResults: false, due: clock + 1_000 });
    const r = await call("POST", `/api/assignments/${a.code}/submit`, { device: STUDENT_A, name: "Ana", project: solved() });
    expect(r.body.submission).toMatchObject({ result: null, resultHidden: true });
    clock += 2_000;
    const late = await call("POST", `/api/assignments/${a.code}/submit`, { device: STUDENT_A, name: "Ana", project: solved() });
    expect(late.status).toBe(409);
    expect(late.body.error).toBe("past_due");
    const view = await call("GET", `/api/assignments/${a.code}`, undefined, { "x-forge-device": STUDENT_A });
    expect(view.body.open).toBe(false);
    expect(view.body.mine).toMatchObject({ resultHidden: false, result: { score: 4 } });
  });

  it("gives the teacher every student's results, the board and a CSV", async () => {
    const { token, cls } = await makeClass();
    const a = await makeAssignment(token, cls.id);
    await call("POST", "/api/join", { code: cls.joinCode, device: STUDENT_B, name: "=Bruno" });
    await call("POST", `/api/assignments/${a.code}/submit`, { device: STUDENT_A, name: "Ana", project: solved() });
    const dash = await call("GET", `/api/assignments/${a.code}/submissions`, undefined, { "x-forge-owner": token });
    expect(dash.status).toBe(200);
    expect(dash.body.tests).toHaveLength(4);
    expect(dash.body.rows.map((r: { name: string; at: number | null }) => [r.name, r.at !== null])).toEqual([
      ["=Bruno", false],
      ["Ana", true],
    ]);
    const ana = dash.body.rows.find((r: { name: string }) => r.name === "Ana");
    expect(ana.result.tests.every((t: { pass: boolean }) => t.pass)).toBe(true);
    const one = await call("GET", `/api/assignments/${a.code}/submissions/${ana.sid}`, undefined, { "x-forge-owner": token });
    expect(one.body.project.root).toBe("main");
    expect((await call("GET", `/api/assignments/${a.code}/submissions`)).status).toBe(401);

    const csv = await call("GET", `/api/assignments/${a.code}/export.csv`, undefined, { "x-forge-owner": token });
    expect(csv.status).toBe(200);
    expect(csv.headers.get("content-type")).toContain("text/csv");
    expect(csv.headers.get("content-disposition")).toContain(`${a.code}.csv`);
    const lines = csv.text.replace(/^﻿/, "").trim().split("\r\n");
    expect(lines[0]).toBe("student,submitted_at,attempts,score,max_score,gates,ps,verified,t0,t1,t2,t3".replace(/t(\d)/g, (_, i) => `A=${Number(i) >> 1} B=${Number(i) & 1}`));
    expect(lines[1]!.startsWith("'=Bruno,")).toBe(true);
    expect(lines[2]).toMatch(/^Ana,\d{4}-\d\d-\d\dT.*,1,4,4,1,12,yes,1,1,1,1$/);
  });

  it("rate-limits submissions per device", async () => {
    const { token, cls } = await makeClass();
    const a = await makeAssignment(token, cls.id);
    const codes: number[] = [];
    for (let i = 0; i < 8; i++)
      codes.push((await call("POST", `/api/assignments/${a.code}/submit`, { device: STUDENT_A, name: "Ana", project: solved() })).status);
    expect(codes.slice(0, 6).every((c) => c === 200)).toBe(true);
    expect(codes.at(-1)).toBe(429);
  });

  it("keeps everything across a restart", async () => {
    const { token, cls } = await makeClass();
    const a = await makeAssignment(token, cls.id);
    await call("POST", `/api/assignments/${a.code}/submit`, { device: STUDENT_A, name: "Ana", project: solved() });
    await shutdown();
    await boot();
    const dash = await call("GET", `/api/assignments/${a.code}/submissions`, undefined, { "x-forge-owner": token });
    expect(dash.body.rows[0]).toMatchObject({ name: "Ana", count: 1 });
  });
});

describe("limits", () => {
  it("caps students per class and class creation per IP", async () => {
    await boot(stubGrader, {
      limits: { ...configFromEnv({}).limits, studentsPerClass: 1, createsPerHour: 2 },
    });
    const { token, cls } = await makeClass();
    await call("POST", "/api/join", { code: cls.joinCode, device: STUDENT_A, name: "Ana" });
    expect((await call("POST", "/api/join", { code: cls.joinCode, device: STUDENT_B, name: "Bea" })).status).toBe(507);
    await makeAssignment(token, cls.id);
    expect((await call("POST", "/api/classes", { name: "Third" }, { "x-forge-owner": token })).status).toBe(429);
  });
});

describe("without a grader", () => {
  it("keeps the browser's result, marked unverified", async () => {
    await boot(null);
    const { token, cls } = await makeClass();
    const a = await makeAssignment(token, cls.id);
    const claimed = { score: 9, tests: [{ pass: true }, { pass: false }, { pass: true }, { pass: true }], metrics: { gates: 2 } };
    const r = await call("POST", `/api/assignments/${a.code}/submit`, { device: STUDENT_A, name: "Ana", project: solved(), claimed });
    expect(r.body.submission.verified).toBe(false);
    expect(r.body.submission.result.score).toBe(3); // never more than the passing tests
    expect((await call("GET", "/api/health")).body.grading).toBe("none");
  });
});

describe("with the real grader core", () => {
  it("runs the student's board in the simulator", async () => {
    const { grader } = await loadGrader(join(import.meta.dirname, "../../forge/src/classroom/gradeCore.ts"));
    expect(grader).not.toBeNull();
    await boot(grader);
    const { token, cls } = await makeClass();
    const a = await makeAssignment(token, cls.id);
    const right = await call("POST", `/api/assignments/${a.code}/submit`, { device: STUDENT_A, name: "Ana", project: solved("and") });
    expect(right.body.submission.result).toMatchObject({ score: 4, maxScore: 4 });
    expect(right.body.submission.result.metrics.gates).toBe(1);
    expect(right.body.submission.result.metrics.ps).toBeGreaterThan(0);
    const xor = await call("POST", `/api/assignments/${a.code}/submit`, { device: STUDENT_B, name: "Bea", project: solved("xor") });
    expect(xor.body.submission.result.score).toBe(1);
    expect(xor.body.submission.result.tests.map((t: { pass: boolean }) => t.pass)).toEqual([true, false, false, false]);
  });
});

describe("helpers", () => {
  it("validates specs strictly", () => {
    expect(() => testSpec({ ...andSpec, inputs: [{ label: "A", bits: 1 }, { label: "A", bits: 1 }] })).toThrow();
    expect(() => testSpec({ ...andSpec, outputs: [{ label: "<Y>", bits: 1 }] })).toThrow();
    expect(testSpec({ ...andSpec, tests: [{ set: {}, expect: { Y: null } }] }).tests[0]).toEqual({ set: { A: 0, B: 0 }, expect: { Y: null } });
  });
  it("summarises any grader output safely", () => {
    const s = summarise({ score: 1e9, tests: [{ pass: true, name: "x".repeat(500) }], metrics: { gates: -3, ps: "fast" } }, testSpec(andSpec));
    expect(s.score).toBe(1);
    expect(s.metrics).toEqual({ gates: 0, ps: 0, parts: 0, wires: 0 });
    expect(s.tests).toHaveLength(4);
    expect(s.tests[0]!.name.length).toBeLessThanOrEqual(80);
  });
  it("finds broken locks", () => {
    expect(brokenLocks(starter, solved(), ["a", "b", "y"])).toEqual([]);
    const gone = { root: "main", circuits: { main: { ...starter.circuits.main, parts: io.slice(1) } } };
    expect(brokenLocks(starter, gone, ["a", "b", "y"])).toEqual(["A"]);
  });
  it("never writes a spreadsheet formula", () => {
    expect(csvCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(csvCell('a "b", c')).toBe('"a ""b"", c"');
    expect(csvCell("-1")).toBe("'-1");
  });
});

describe("classroom evidence and privacy", () => {
  it("reserves private vectors and replay files for the instructor, even after score release", async () => {
    const { grader } = await loadGrader(join(import.meta.dirname, "../../forge/src/classroom/gradeCore.ts"));
    await boot(grader);
    const { token, cls } = await makeClass();
    const spec = { ...andSpec, tests: andSpec.tests.map(row => ({ ...row, name: "teacher-only case" })) };
    const a = await makeAssignment(token, cls.id, { spec, showResults: false, privateTests: true });
    const path = `/api/assignments/${a.code}`, teacher = { "x-forge-owner": token }, student = { "x-forge-device": STUDENT_A };
    const attempt = await call("POST", path + "/submit", { name: "Private name", device: STUDENT_A, project: solved("or") });
    expect(attempt.body.submission).toMatchObject({ verified: true, resultHidden: true, result: null });
    const dashboard = (await call("GET", path + "/submissions", undefined, teacher)).body;
    const row = dashboard.rows[0];
    expect(row.testVersion).toMatch(/^[0-9a-f]{64}$/);
    expect(row.simulatorVersion).toContain("forge-engine");
    expect(row.result.tests[0].name).toBe("teacher-only case");
    expect((await call("PUT", path, { privateTests: false }, teacher)).status).toBe(409);
    expect((await call("PUT", path, { showResults: true, title: "Updated" }, teacher)).status).toBe(200);
    const view = await call("GET", path, undefined, student);
    expect(view.body).toMatchObject({ spec: null, privateTests: true, mine: { result: { score: 2, maxScore: 4, tests: [] } } });
    expect(view.text).not.toContain("teacher-only");
    const mine = await call("GET", path + "/mine", undefined, student);
    expect(mine.body.result.tests).toEqual([]);
    expect(mine.text).not.toContain("teacher-only");
    const replay = `${path}/replay/${row.sid}`;
    expect((await call("GET", replay, undefined, student)).status).toBe(401);
    expect((await call("GET", replay, undefined, { "x-forge-owner": (await makeClass()).token })).status).toBe(404);
    const evidence = await call("GET", replay, undefined, teacher);
    expect(evidence.body).toMatchObject({ format: "forge-classroom-replay-v1", simulatorVersion: row.simulatorVersion, testVersion: row.testVersion, starter, project: solved("or"), spec, locked: ["a", "b", "y"], result: row.result });
    expect(evidence.text).not.toContain("Private name");
    await shutdown();
    await boot(null);
    expect((await call("GET", replay, undefined, teacher)).body).toEqual(evidence.body);
    expect((await call("POST", path + "/submit", { name: "A", device: STUDENT_A, project: solved(), claimed: { score: 4 } })).status).toBe(503);
    expect((await call("GET", path + "/mine", undefined, student)).body.count).toBe(1);
    expect((await call("POST", `/api/classes/${cls.id}/assignments`, { title: "Private", starter, spec, privateTests: true }, teacher)).status).toBe(409);
  });

  it("keeps the earlier submission and grade if the grader goes offline", async () => {
    let available = true, budget = false;
    await boot((...args) => {
      if (budget) return { error: "budget", score: 0 };
      if (!available) throw new Error("grading interrupted");
      return stubGrader(...args);
    });
    const { cls, token } = await makeClass();
    const a = await makeAssignment(token, cls.id);
    const path = `/api/assignments/${a.code}`, device = STUDENT_A;
    expect((await call("POST", path + "/submit", { device, name: "Ana", project: solved() })).status).toBe(200);
    available = false;
    expect((await call("POST", path + "/submit", { device, name: "Ana", project: solved("or") })).status).toBe(503);
    budget = true;
    const limited = await call("POST", path + "/submit", { device, name: "Ana", project: solved("or") });
    expect(limited).toMatchObject({ status: 503, body: { error: "grade_budget" } });
    expect((await call("GET", path + "/mine", undefined, { "x-forge-device": device })).body)
      .toMatchObject({ count: 1, project: solved(), result: { score: 4 } });
  });

  it("replaces a teacher key for every class atomically and survives a restart", async () => {
    await boot();
    const { token, cls } = await makeClass();
    const first = { "x-forge-owner": token };
    expect((await call("POST", "/api/classes", { name: "Second" }, first)).status).toBe(201);
    const rotate = (headers: Record<string, string>) => call("POST", "/api/classes/rotate-key", { confirm: true }, headers);
    expect((await call("POST", "/api/classes/rotate-key", {}, first)).status).toBe(400);
    const simultaneous = await Promise.all([rotate(first), rotate(first)]);
    expect(simultaneous.filter(response => response.status === 200)).toHaveLength(1);
    const second = { "x-forge-owner": simultaneous.find(response => response.status === 200)!.body.ownerToken };
    await shutdown();
    await boot();
    expect((await call("GET", "/api/classes", undefined, second)).body.classes).toHaveLength(2);
    expect((await call("GET", "/api/classes", undefined, first)).status).toBe(401);
    const third = { "x-forge-owner": (await rotate(second)).body.ownerToken };
    expect((await call("GET", `/api/classes/${cls.id}`, undefined, second)).status).toBe(401);
    expect((await call("POST", "/api/classes", { name: "Stale key" }, second)).status).toBe(401);
    expect((await call("GET", "/api/classes", undefined, third)).body.classes).toHaveLength(2);
    const keys = await readFile(join(dir, "teacher-keys.json"), "utf8");
    for (const key of [token, second["x-forge-owner"], third["x-forge-owner"]]) expect(keys).not.toContain(key);
  });

  it("removes only classes whose instructor selected an expiration date", async () => {
    await boot();
    const { cls, token } = await makeClass("Preserved");
    const owner = { "x-forge-owner": token };
    expect((await call("POST", "/api/classes", { name: "Past", retainUntil: clock }, owner)).status).toBe(400);
    const expires = clock + 60_000;
    const created = (await call("POST", "/api/classes", { name: "Expire", retainUntil: expires }, owner)).body.class;
    const a = await makeAssignment(token, created.id);
    const path = `/api/assignments/${a.code}`;
    expect((await call("GET", path)).body.retainUntil).toBe(expires);
    expect((await call("PUT", path, { due: expires }, owner)).body.error).toBe("due_after_retention");
    expect((await call("POST", path + "/submit", { name: "A", device: STUDENT_A, project: solved() })).status).toBe(200);
    const sid = (await call("GET", path + "/submissions", undefined, owner)).body.rows[0].sid;
    clock = expires;
    expect((await call("GET", path)).status).toBe(404);
    for (const file of [`classes/${created.id}.json`, `assignments/${a.code}.json`, `submissions/${a.code}/${sid}.json`]) {
      await expect(readFile(join(dir, file))).rejects.toMatchObject({ code: "ENOENT" });
    }
    await shutdown();
    await boot();
    expect((await call("GET", "/api/classes", undefined, owner)).body.classes).toEqual([cls]);
  });

  it("trusts only school identities in managed mode and binds submissions across devices", async () => {
    const key = "trusted-proxy-key-for-identity-test";
    const origin = "https://school.example";
    await boot(stubGrader, { classroomProxyKey: key, corsOrigins: [origin] });
    expect(() => configFromEnv({ FORGE_CLASSROOM_PROXY_KEY: key })).toThrow(/explicit/);
    const teacher = { "x-forge-proxy-key": key, "x-forge-subject": "issuer:faculty", "x-forge-role": "teacher", origin };
    const student = { ...teacher, "x-forge-subject": "issuer:student", "x-forge-role": "student" };
    expect((await call("GET", "/api/classes/session", undefined, student)).body).toMatchObject({ managed: true, teacher: false });
    expect((await call("GET", "/api/classes", undefined, { "x-forge-owner": STUDENT_A })).status).toBe(401);
    expect((await call("GET", "/api/classes", undefined, { ...teacher, origin: "https://elsewhere.example" })).status).toBe(403);
    expect((await call("POST", "/api/classes", { name: "Test" }, student)).status).toBe(403);
    const result = (await call("POST", "/api/classes", { name: "Managed" }, teacher)).body;
    expect(result.ownerToken).toBeUndefined();
    const a = (await call("POST", `/api/classes/${result.class.id}/assignments`, { title: "T", starter, spec: andSpec }, teacher)).body;
    const path = `/api/assignments/${a.code}`;
    expect((await call("GET", path)).status).toBe(401);
    expect((await call("POST", path + "/submit", { device: STUDENT_A, name: "Ana", project: solved() }, student)).status).toBe(200);
    expect((await call("GET", path + "/mine", undefined, { ...student, "x-forge-device": STUDENT_B })).body.result.score).toBe(4);
    expect((await call("GET", path + "/mine", undefined, { ...student, "x-forge-subject": "issuer:other", "x-forge-device": STUDENT_A })).status).toBe(404);
    expect((await call("GET", path + "/submissions", undefined, student)).status).toBe(403);
  });
});
