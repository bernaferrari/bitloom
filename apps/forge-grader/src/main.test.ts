import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, it } from "vitest";
import { fullAdder } from "../../forge/src/grading/fixtures";
import { encodeShare } from "../../forge/src/state/share";
import { run } from "./main";
const dirs: string[] = [];
afterEach(() => dirs.splice(0).forEach(dir => rmSync(dir, { recursive: true, force: true })));
const setup = () => { const dir = mkdtempSync(join(tmpdir(), "forge-cli-")); dirs.push(dir); writeFileSync(join(dir, "tests.txt"), "A B Cin S Cout\n0 0 0 0 0\n0 1 1 0 1\n1 1 1 1 1"); return dir; };
it("grades actual files and emits Gradescope credit and useful failures", async () => {
  const dir = setup(), output = join(dir, "results.json"), submission = join(dir, "board.json");
  writeFileSync(submission, JSON.stringify(fullAdder()));
  const args = ["--submission", submission, "--tests", join(dir, "tests.txt"), "--format", "gradescope", "--output", output];
  expect(await run(args)).toBe(0);
  expect(JSON.parse(readFileSync(output, "utf8"))).toMatchObject({ score: 3, tests: [{ status: "passed", max_score: 3 }] });
  writeFileSync(submission, JSON.stringify(fullAdder({ carryBug: true })));
  expect(await run(args)).toBe(1);
  expect(JSON.parse(readFileSync(output, "utf8")).tests[0].output).toContain("Cout");
  writeFileSync(submission, "broken upload");
  expect(await run(args)).toBe(2);
  expect(JSON.parse(readFileSync(output, "utf8"))).toMatchObject({ score: 0, tests: [] });
});
it("grades a self-contained Forge share link without fetching the URL", async () => {
  const dir = setup(), submission = join(dir, "link.txt");
  const body = await encodeShare({ project: fullAdder(), kind: "circuit" });
  writeFileSync(submission, `https://does-not-exist.invalid/#/s/${body}`);
  expect(await run(["--submission", submission, "--tests", join(dir, "tests.txt"), "--format", "json", "--output", join(dir, "result.json")])).toBe(0);
});

it("replays a failing attempt offline, checking the circuit, simulator, rubric and all verdicts", async () => {
  const { grade, specFromBoard } = await import("../../forge/src/classroom/gradeCore");
  const { contentVersion, REPLAY_FORMAT, testVersion } = await import("../../forge-server/src/evidence");
  const dir = setup(), file = join(dir, "attempt.replay.json"), output = join(dir, "report.json");
  const reference = fullAdder(), student = fullAdder({ carryBug: true });
  const generated = specFromBoard(reference);
  if (!generated.ok) throw new Error(generated.reason);
  const project = { root: student.main, circuits: student.circuits };
  const rubric = { spec: generated.spec, locked: [], starter: { root: reference.main, circuits: reference.circuits } };
  const result = grade(student, rubric.spec);
  expect(result.score).toBeLessThan(result.maxScore);
  const archive = { format: REPLAY_FORMAT, project, ...rubric, simulatorVersion: result.simulatorVersion, testVersion: testVersion(rubric), projectVersion: contentVersion(project), result };
  const replay = (patch = {}, format = "json") => {
    writeFileSync(file, JSON.stringify({ ...archive, ...patch }));
    return run(["--replay", file, "--format", format, "--output", output]);
  };
  expect(await replay()).toBe(0);
  expect(JSON.parse(readFileSync(output, "utf8"))).toMatchObject({ matches: true, changedRows: [], observed: { score: result.score } });
  expect(await replay({}, "human")).toBe(0);
  expect(readFileSync(output, "utf8")).toContain("First failure on row");
  expect(await replay({ result: { ...result, score: 0, tests: result.tests.map(row => ({ ...row, pass: !row.pass })) } })).toBe(1);
  expect(JSON.parse(readFileSync(output, "utf8")).changedRows).toHaveLength(result.tests.length);
  await expect(replay({ simulatorVersion: "older-engine" })).rejects.toThrow(/Simulator version/);
  await expect(replay({ locked: ["another"] })).rejects.toThrow(/Test version/);
  await expect(replay({ project: rubric.starter })).rejects.toThrow(/Submitted board/);
});
