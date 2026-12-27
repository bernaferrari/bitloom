// @vitest-environment jsdom
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EXAMPLES } from "../game/examples";
import { LEVELS, levelById } from "../game/levels";
import { placeReference } from "../game/solutions";
import { buildLevelProject } from "../game/runner";
import type { Project } from "../model/types";
import { sameElectrics } from "../sim/electrics";
import { MAX_LINK_CHARS, MAX_READ_CHARS, SHARE_FORMAT, decodeShareBody, encodeShareBody, fromBase64Url, toBase64Url } from "./shareCodec";
import { deflateRaw, inflateRaw } from "./shareDeflate";
import { challengeFrom, checkChallenge, decodeShare, encodeShare, makeShareLink, readProject, shareInputs } from "./share";
import { repairProject } from "./saves";
import { commit, editor, emptyProject, engine, loadProject } from "./editor";
import { listProjects } from "./storage";
import { openShared, remixShared } from "./shareSession";
import { shareView } from "./share";

const codecs = [
  { name: "native streams", native: true },
  { name: "JS fallback", native: false },
];

/** What a project should look like after a trip through a link: the same board, a fresh id. */
const comparable = (p: Project) => {
  const r = repairProject(p);
  return { name: r.name, main: r.main, circuits: r.circuits };
};

describe("share codec", () => {
  it("JS deflate and inflate agree with zlib", () => {
    const text = new TextEncoder().encode(JSON.stringify(EXAMPLES.map((e) => e.build("en"))));
    const ours = deflateRaw(text);
    const same = (a: Uint8Array) => Buffer.from(a).equals(Buffer.from(text));
    expect(same(inflateRawSync(ours))).toBe(true);
    expect(same(inflateRaw(new Uint8Array(deflateRawSync(text)), 1e8))).toBe(true);
    expect(same(inflateRaw(new Uint8Array(deflateRawSync(text, { strategy: 4 })), 1e8))).toBe(true);
    expect(same(inflateRaw(new Uint8Array(deflateRawSync(text, { level: 0 })), 1e8))).toBe(true);
    expect(ours.length).toBeLessThan(text.length / 3);
  });

  it("starts with the format version", async () => {
    const body = await encodeShareBody({ hello: "world" });
    expect(fromBase64Url(body)[0]).toBe(SHARE_FORMAT);
    expect(body).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("refuses a newer format with its own reason", async () => {
    const bytes = fromBase64Url(await encodeShareBody({ a: 1 }));
    bytes[0] = SHARE_FORMAT + 1;
    await expect(decodeShareBody(toBase64Url(bytes))).rejects.toMatchObject({ reason: "newer" });
  });

  it("stops a tiny link that would unpack into something huge", async () => {
    const bomb = new Uint8Array(deflateRawSync(Buffer.alloc(20_000_000, 32)));
    const body = toBase64Url(Uint8Array.from([SHARE_FORMAT, 1, ...bomb]));
    expect(body.length).toBeLessThan(MAX_READ_CHARS);
    for (const { native } of codecs) await expect(decodeShareBody(body, { native })).rejects.toMatchObject({ reason: "tooBig" });
  });
});

describe.each(codecs)("share links ($name)", ({ native }) => {
  it.each(EXAMPLES.map((e) => [e.id, e] as const))("round-trips the %s example", async (_id, example) => {
    const project = example.build("en");
    const body = await encodeShare({ kind: "circuit", project }, { native });
    expect(body.length).toBeLessThan(MAX_LINK_CHARS);
    const result = await decodeShare(body, { native });
    if (!result.ok) throw new Error(result.reason);
    expect(result.share.kind).toBe("circuit");
    expect(result.share.project.id).not.toBe(project.id);
    expect(comparable(result.share.project)).toEqual(comparable(project));
    expect(sameElectrics(project, { ...result.share.project, id: project.id })).toBe(true);
  });

  it("round-trips a puzzle solution with its puzzle id", async () => {
    const level = LEVELS.find((l) => l.fn)!;
    const project = buildLevelProject(level);
    const body = await encodeShare({ kind: "solution", project, levelId: level.id }, { native });
    const result = await decodeShare(body, { native });
    expect(result.ok && result.share).toMatchObject({ kind: "solution", levelId: level.id });
    expect(result.ok && result.share.project.levelId).toBeUndefined();
  });
});

describe("malformed links", () => {
  const encode = (value: unknown) => encodeShareBody(value);
  it.each([
    ["empty", ""],
    ["not base64", "%%%%"],
    ["one stray character", "A"],
    ["random letters", "QUJDREVGR0hJSktMTU5PUA"],
    ["truncated", "AQ"],
  ])("refuses %s", async (_name, body) => {
    expect(await decodeShare(body)).toEqual({ ok: false, reason: "malformed" });
  });

  it("refuses a cut-off link", async () => {
    const body = await encodeShare({ kind: "circuit", project: EXAMPLES[1]!.build("en") });
    expect((await decodeShare(body.slice(0, Math.floor(body.length * 0.6)))).ok).toBe(false);
  });

  it.each([
    ["not an object", 42],
    ["no marker", { k: "circuit", p: {} }],
    ["unknown kind", { f: "forge", k: "virus", p: {} }],
    ["no circuits", { f: "forge", k: "circuit", p: { main: "m" } }],
    ["main missing", { f: "forge", k: "circuit", p: { main: "x", circuits: { m: { parts: [] } } } }],
    ["unknown part", { f: "forge", k: "circuit", p: { main: "m", circuits: { m: { parts: [{ id: "a", kind: "<script>", x: 0, y: 0 }] } } } }],
    ["bad coordinates", { f: "forge", k: "circuit", p: { main: "m", circuits: { m: { parts: [{ id: "a", kind: "and", x: "0", y: 0 }] } } } }],
    ["object props", { f: "forge", k: "circuit", p: { main: "m", circuits: { m: { parts: [{ id: "a", kind: "and", x: 0, y: 0, props: { inputs: { evil: 1 } } }] } } } }],
    ["challenge without goal", { f: "forge", k: "challenge", p: { main: "m", circuits: { m: { parts: [] } } } }],
  ])("refuses %s", async (_name, value) => {
    expect(await decodeShare(await encode(value))).toEqual({ ok: false, reason: "malformed" });
  });

  it("refuses chips that unfold into millions of parts", async () => {
    // Each level holds ten copies of the one below: 10^7 parts from a few hundred bytes.
    const circuits: Record<string, unknown> = {};
    for (let d = 0; d < 7; d++) {
      circuits[`c${d}`] = { name: `c${d}`, isChip: true, parts: Array.from({ length: 10 }, (_, i) => ({ id: `p${i}`, kind: d === 6 ? "and" : "chip", x: i, y: 0, props: d === 6 ? {} : { circuit: `c${d + 1}` } })) };
    }
    const result = await decodeShare(await encode({ f: "forge", k: "circuit", p: { main: "c0", circuits } }));
    expect(result).toEqual({ ok: false, reason: "tooBig" });
  });

  it("refuses a link longer than any Forge makes", async () => {
    expect(await decodeShare("A".repeat(MAX_READ_CHARS + 4))).toEqual({ ok: false, reason: "tooBig" });
  });

  it("keeps a puzzle solution for a puzzle it doesn't know as a plain circuit", async () => {
    const project = EXAMPLES[1]!.build("en");
    const result = await decodeShare(await encodeShare({ kind: "solution", project, levelId: "from-the-future" }));
    expect(result.ok && result.share.kind).toBe("circuit");
  });

  it("repairs dangling wires instead of refusing the board", () => {
    const read = readProject({ main: "m", circuits: { m: { parts: [{ id: "a", kind: "and", x: 0, y: 0 }], wires: [{ id: "w", from: { part: "a", pin: "o" }, to: { part: "gone", pin: "a" } }] } } });
    expect(read.ok && read.project.circuits.m!.wires).toEqual([]);
  });
});

describe("too big for a link", () => {
  it("says so instead of making a link that won't open", async () => {
    const project = emptyProject("Huge");
    const main = project.circuits[project.main]!;
    // Random labels don't compress: a board this size can't fit in any link.
    main.parts = Array.from({ length: 4000 }, (_, i) => ({ id: `p${i}`, kind: "and", x: i, y: (i * 7919) % 997, rot: 0 as const, label: Math.random().toString(36).slice(2), props: {} }));
    expect(await makeShareLink(project)).toEqual({ ok: false, reason: "tooBig" });
  });
});

describe("challenges", () => {
  const halfAdder = () => EXAMPLES.find((e) => e.id === "half-adder")!.build("en");

  it("keeps only the locked switches and lights, with the lights' behaviour as the goal", () => {
    const made = challengeFrom(halfAdder());
    if (!made.ok) throw new Error(made.reason);
    const main = made.project.circuits[made.project.main]!;
    expect(main.parts.map((p) => p.kind).sort()).toEqual(["led", "led", "switch", "switch"]);
    expect(main.parts.every((p) => p.locked)).toBe(true);
    expect(main.wires).toEqual([]);
    expect(made.goal.inputs.map((i) => i.label)).toEqual(["A", "B"]);
    // Sum, Carry for A,B = 00, 01, 10, 11
    expect(made.goal.rows).toEqual([[0, 0], [1, 0], [1, 0], [0, 1]]);
    expect(checkChallenge(made.goal, made.project).pass).toBe(false);
    expect(checkChallenge(made.goal, halfAdder()).pass).toBe(true);
  });

  it("travels through a link", async () => {
    const link = await makeShareLink(halfAdder(), "challenge");
    if (!link.ok) throw new Error(link.reason);
    const result = await decodeShare(link.body);
    expect(result.ok && result.share.kind).toBe("challenge");
    expect(result.ok && result.share.goal?.rows.length).toBe(4);
  });

  it.each([16, 31, 32])("preserves all %i output bits when sharing and checking a challenge", async (bits) => {
    const board = emptyProject();
    const main = board.circuits[board.main]!;
    const value = 2 ** (bits - 1) + 3;
    const pose = { x: 0, y: 0, rot: 0 as const };
    main.parts = [
      { ...pose, id: "in", kind: "switch", label: "A", props: {} },
      { ...pose, id: "word", kind: "const", props: { bits, value } },
      { ...pose, id: "out", kind: "probe", label: "Word", props: { bits } },
    ];
    main.wires = [{ id: "w", from: { part: "word", pin: "o" }, to: { part: "out", pin: "i" } }];
    const link = await makeShareLink(board, "challenge");
    if (!link.ok) throw new Error(link.reason);
    const decoded = await decodeShare(link.body);
    if (!decoded.ok) throw new Error(decoded.reason);
    const goal = decoded.share.goal!;
    expect(goal.rows).toEqual([[value], [value]]);
    expect(checkChallenge(goal, board).pass).toBe(true);
    main.parts[1]!.props.value = 3;
    expect(checkChallenge(goal, board).pass).toBe(false);
  });

  it("refuses an output it cannot grade without narrowing it", () => {
    const board = halfAdder();
    const part = board.circuits[board.main]!.parts.find((p) => p.kind === "led")!;
    part.kind = "probe";
    part.props.bits = 64;
    expect(challengeFrom(board)).toEqual({ ok: false, reason: "outputLimit" });
  });

  it("explains why a board can't be a challenge", () => {
    expect(challengeFrom(emptyProject())).toEqual({ ok: false, reason: "noSwitches" });
    const clocked = EXAMPLES.find((e) => e.build("en").circuits && JSON.stringify(e.build("en")).includes('"clock"'));
    if (clocked) expect(challengeFrom(clocked.build("en"))).toMatchObject({ ok: false });
  });
});

describe("viewing a shared link", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    shareView.set({ view: null, opening: null, notice: null });
  });

  it("shows the board read-only, running, and never saves it", async () => {
    const project = EXAMPLES.find((e) => e.id === "half-adder")!.build("en");
    const body = await encodeShare({ kind: "circuit", project });
    vi.useRealTimers();
    expect(await openShared(body)).toBe(true);
    vi.useFakeTimers();
    const shown = editor.get().project;
    expect(editor.get().screen).toBe("editor");
    expect(editor.get().running).toBe(true);
    expect(shareView.get().view?.project).toBe(shown);

    commit((c) => ({ ...c, parts: [] }));
    expect(editor.get().project).toBe(shown);
    expect(editor.get().past).toEqual([]);
    vi.advanceTimersByTime(2000);
    editor.set({ screen: "home" });
    vi.advanceTimersByTime(2000);
    expect(listProjects()).toEqual([]);
    expect(Object.keys(localStorage).filter((k) => k.startsWith("forge:project:"))).toEqual([]);
    expect(shareView.get().view).toBeNull();
  });

  it("shares stable input values and remixes the recipient's current positions", async () => {
    vi.useRealTimers();
    const project = emptyProject();
    project.circuits[project.main]!.parts = ["switch", "number", "button"].map((kind, index) => ({
      id: kind, kind, x: 0, y: index * 6, rot: 0, props: { bits: 32 },
    }));
    loadProject(project);
    engine.setInput("switch", 1);
    engine.setInput("number", 0xffffffff);
    engine.setInput("button", 1);
    const inputs = shareInputs(project, engine);
    expect(inputs).toEqual({ switch: 1, number: 0xffffffff });
    const link = await makeShareLink(project, "circuit", { inputs });
    if (!link.ok) throw new Error(link.reason);
    loadProject(emptyProject());
    expect(await openShared(link.body)).toBe(true);
    expect(engine.getInput("switch")).toBe(1);
    expect(engine.getInput("number")).toBe(0xffffffff);
    expect(engine.getInput("button")).toBe(0);
    engine.setInput("switch", 0);
    remixShared();
    expect(engine.getInput("switch")).toBe(0);
    expect(engine.getInput("number")).toBe(0xffffffff);
    editor.set({ screen: "home" });
  });

  it("Remix makes an editable copy of your own", async () => {
    const body = await encodeShare({ kind: "circuit", project: EXAMPLES.find((e) => e.id === "half-adder")!.build("en") });
    vi.useRealTimers();
    await openShared(body);
    vi.useFakeTimers();
    const shared = editor.get().project;
    const copy = remixShared()!;
    expect(copy.id).not.toBe(shared.id);
    commit((c) => ({ ...c, parts: c.parts.slice(1) }));
    expect(editor.get().project.circuits[copy.main]!.parts.length).toBe(shared.circuits[shared.main]!.parts.length - 1);
    vi.advanceTimersByTime(1000);
    expect(listProjects().map((p) => p.id)).toEqual([copy.id]);
  });

  it("checks a shared puzzle solution again on arrival, and never records progress", async () => {
    const level = levelById("xor")!;
    const board = buildLevelProject(level);
    const main = board.circuits[board.main]!;
    const ref = placeReference(level, main, board, "full", "s_");
    const solved = { ...board, circuits: { ...board.circuits, [board.main]: { ...main, parts: [...main.parts, ...ref.parts], wires: [...main.wires, ...ref.wires] } } };
    vi.useRealTimers();
    await openShared(await encodeShare({ kind: "solution", project: solved, levelId: level.id }));
    expect(shareView.get().view).toMatchObject({ kind: "solution", levelId: "xor", solved: true });
    expect(editor.get().project.levelId).toBeUndefined();
    await openShared(await encodeShare({ kind: "solution", project: board, levelId: level.id }));
    expect(shareView.get().view?.solved).toBe(false);
    expect(localStorage.getItem("forge:progress")).toBeNull();
  });

  it("a broken link lands on Home with a friendly notice", async () => {
    loadProject(emptyProject());
    vi.useRealTimers();
    expect(await openShared("not-a-real-link")).toBe(false);
    expect(editor.get().screen).toBe("home");
    expect(shareView.get().notice).toBe("malformed");
  });
});
