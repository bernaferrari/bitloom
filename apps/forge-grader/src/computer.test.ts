import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, it } from "vitest";
import { forwardExample } from "../../forge/scripts/forwardExample";
import { evidence, MAX_EVIDENCE_BYTES } from "../../forge/src/campaign/evidence";
import { FORWARD_IDS, FORWARD_RUBRIC } from "../../forge/src/campaign/forwardAssessment";
import { kits, newPath } from "../../forge/src/campaign/hardware";
import { stages, type Stage } from "../../forge/src/campaign/path";
import { correctChain } from "../../forge/src/campaign/wide";
import { studentRVSource } from "../../forge/src/campaign/rvBridge";
import { SIMULATOR_VERSION } from "../../forge/src/grading/signals";
import { run } from "./main";

const temporary: string[] = [];
function folder() {
  const dir = mkdtempSync(join(tmpdir(), "student-hardware-"));
  temporary.push(dir);
  return dir;
}
afterEach(() => {
  for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function assembled(last: Stage = "computer") {
  const p = newPath();
  for (const id of stages) {
    const kit = kits[id];
    p.main = id;
    p.circuits[id] = { ...kit.circuit, wires: [...kit.circuit.wires, ...kit.leads] };
    if (id === last) break;
  }
  return structuredClone(evidence(p));
}

function submission() {
  const dir = folder(),
    input = join(dir, "my computer.bitloom.json"),
    output = join(dir, "results.json");
  return {
    dir,
    input,
    output,
    grade(file: unknown, format = "json", ...args: string[]) {
      writeFileSync(input, JSON.stringify(file));
      return run(["--computer", input, "--format", format, "--output", output, ...args]);
    },
    read: () => JSON.parse(readFileSync(output, "utf8")),
  };
}

it("reruns all nine submitted circuits, excludes self-reports and exposes version drift", async () => {
  const test = submission(),
    file = assembled();
  file.checks = [];
  file.engine = "older";
  file.project.computerPath.explanation = "Please do not echo this in a batch report";
  expect(await test.grade(file)).toBe(0);
  const report = test.read();
  expect(report).toMatchObject({
    simulatorVersion: SIMULATOR_VERSION,
    testVersion: "computer-path-v1",
    maxScore: 9,
    results: [{ score: 9, submittedEngine: "older", sameEngine: false, draft: false }],
  });
  expect(JSON.stringify(report)).not.toContain("Please do not echo");
  expect(report.results[0].sha256).toMatch(/^[0-9a-f]{64}$/);
  expect(report.results[0].tests.map((row: { totalRows: number }) => row.totalRows)).toEqual([
    2, 4, 4, 8, 256, 512, 8, 9, 9,
  ]);
  expect(report.results[0].tests[5].scope).toBe("combinational");
  expect(report.results[0].tests[6].scope).toBe("clocked");
  expect(await test.grade(file, "gradescope")).toBe(0);
  expect(test.read().tests[8]).toMatchObject({
    score: 1,
    max_score: 1,
    tags: ["clocked"],
    status: "passed",
  });
  expect(test.read().output).toContain("different simulator");
});

it("receives no points for a fabricated success after disconnecting NOT", async () => {
  const test = submission(),
    file = assembled();
  file.project.circuits.not!.wires.pop();
  file.project.computerPath.finished = true;
  expect(file.checks.every((test) => test.passed === test.total)).toBe(true);
  expect(await test.grade(file)).toBe(1);
  expect(test.read().results[0].score).toBe(0);
  expect(test.read().results[0].tests[0].firstFailure).toMatchObject({
    row: 2,
    inputs: { A: 1 },
    mismatch: { label: "Y", actual: "X", expected: 0 },
  });
  expect(await test.grade(file, "human")).toBe(1);
  expect(readFileSync(test.output, "utf8")).toContain("Y expected 0, received X");
});

it("holds a fixed denominator for an incomplete assignment and accepts an earlier checkpoint", async () => {
  const test = submission(),
    file = assembled("half");
  expect(await test.grade(file)).toBe(1);
  expect(test.read().results[0].score).toBe(3);
  expect(test.read().results[0].tests[3].status).toBe("missing");
  expect(await test.grade(file, "gradescope", "--through", "half")).toBe(0);
  expect(test.read().score).toBe(3);
  expect(test.read().tests).toHaveLength(3);
  await expect(test.grade(file, "json", "--through", "madeUp")).rejects.toThrow(/--through/);
});

it("detects an uninstalled program and an altered component kit", async () => {
  const test = submission(),
    file = assembled();
  file.project.computerPath.program = "ADD 0";
  expect(await test.grade(file)).toBe(1);
  expect(test.read().results[0]).toMatchObject({ score: 8, draft: true });
  file.project.circuits.not!.parts[1]!.kind = "const";
  expect(await test.grade(file, "gradescope")).toBe(2);
  expect(test.read()).toMatchObject({ score: 0, tests: [] });
  expect(test.read().output).toContain("kit");
});

it("replays the 32-bit adder and both cache runs without scoring the optional exercise", async () => {
  const test = submission(),
    file = assembled();
  const source = studentRVSource.replace("addi x2, x0, 4", "addi x2, x0, 6");
  const processor = {
    chain: [...correctChain] as string[],
    source,
    explanation: "Do not echo this.",
  };
  file.project.computerPath.processor = processor;
  expect(await test.grade(file)).toBe(0);
  const result = test.read().results[0];
  expect(result.score).toBe(9);
  expect(result.advisory.adder32.pass).toBe(true);
  expect(result.advisory.processor).toMatchObject({
    passed: true,
    goal: true,
    reports: [
      { lines: 4, passed: true, storedResult: 60, dataMisses: 12 },
      { lines: 16, passed: true, storedResult: 60, dataMisses: 0 },
    ],
  });
  expect(JSON.stringify(result)).not.toContain("Do not echo this.");
  processor.source = studentRVSource;
  expect(await test.grade(file)).toBe(0);
  expect(test.read().results[0].advisory.processor).toMatchObject({ passed: true, goal: false });
  processor.chain[2] = "";
  expect(await test.grade(file)).toBe(0);
  const invalid = test.read().results[0];
  expect(invalid.advisory.adder32.pass).toBe(false);
  expect(invalid.advisory.processor).toBeUndefined();
});

it("continues past damaged and oversized exports, keeps deterministic order and neutralizes formula names", async () => {
  const { dir, output } = submission();
  const valid = JSON.stringify(assembled("not"));
  writeFileSync(join(dir, '=1,"2".bitloom.json'), valid);
  writeFileSync(join(dir, "broken.bitloom.json"), "{");
  writeFileSync(join(dir, "large.bitloom.json"), "x".repeat(MAX_EVIDENCE_BYTES + 1));
  mkdirSync(join(dir, "nested"));
  writeFileSync(join(dir, "nested", "skipped.bitloom.json"), valid);
  for (let i = 0; i < 20; i++) writeFileSync(join(dir, "s" + i + ".bitloom.json"), valid);
  const grade = (format: string) =>
    run(["--computer", dir, "--through", "not", "--format", format, "--output", output]);
  expect(await grade("json")).toBe(2);
  const results = JSON.parse(readFileSync(output, "utf8")).results;
  expect(results).toHaveLength(23);
  expect(results[0].score).toBe(1);
  expect(results[1].error).toContain("Invalid");
  expect(results[2].error).toContain("size");
  expect(results[22].score).toBe(1);
  expect(await grade("csv")).toBe(2);
  const csv = readFileSync(output, "utf8");
  expect(csv.split("\r\n")).toHaveLength(24);
  expect(csv).toContain('"broken.bitloom.json","",1,"not","invalid"');
  expect(csv).toContain('"large.bitloom.json","",1,"not","invalid"');
  expect(csv).toContain(`"'=1,""2"".bitloom.json",1,1,"not","passed"`);
  expect(await grade("gradescope")).toBe(2);
  expect(JSON.parse(readFileSync(output, "utf8")).tests).toEqual([]);
});

it("never writes a report over a submission, even when Gradescope catches invalid options", async () => {
  const { input } = submission();
  writeFileSync(input, "student work");
  await expect(
    run(["--computer", input, "--format", "gradescope", "--output", input]),
  ).rejects.toThrow(/separate/);
  expect(readFileSync(input, "utf8")).toBe("student work");
});

it("grades only the forwarding rubric and excludes student text from staff and student reports", async () => {
  const test = submission();
  const p = forwardExample();
  const processor = p.computerPath.processor!;
  const forwarding = processor.forwarding!;
  const privateText = "PRIVATE_STUDENT_TEXT";
  processor.explanation = privateText;
  processor.source = privateText; // Unrelated, invalid cache assembly must never become an assignment test.
  forwarding.source += "\n# " + privateText;
  forwarding.prediction = privateText;
  forwarding.explanation = privateText;
  p.computerPath.feedback = { target: "forwarding", comment: privateText, response: privateText };
  const file = evidence(p);
  const grade = (format: string) => test.grade(file, format, "--through", "forwarding");
  expect(await grade("json")).toBe(0);
  const report = test.read();
  expect(report).toMatchObject({
    through: "forwarding",
    assigned: FORWARD_IDS,
    rubric: FORWARD_RUBRIC,
    maxScore: 8,
    results: [{ score: 8 }],
  });
  const result = report.results[0];
  expect(result.tests.map((row: { id: string }) => row.id)).toEqual(FORWARD_IDS);
  expect(result.advisory).toBeUndefined();
  expect(JSON.stringify(report)).not.toContain(privateText);
  expect(await grade("human")).toBe(0);
  const summary = readFileSync(test.output, "utf8");
  expect(summary).toContain("8/8");
  expect(summary).not.toContain(privateText);
  expect(summary).not.toContain("ADD32 128/");
  expect(await grade("gradescope")).toBe(0);
  const rubric = test.read();
  expect(rubric.tests).toHaveLength(8);
  expect(rubric.score).toBe(8);
  for (const row of rubric.tests)
    expect(row).toMatchObject({ score: 1, max_score: 1, tags: ["forwarding"] });
  expect(JSON.stringify(rubric)).not.toContain(privateText);
  expect(await grade("csv")).toBe(0);
  const csv = readFileSync(test.output, "utf8");
  expect(csv).toContain(',8,8,"forwarding"');
  expect(csv).not.toContain(privateText);
  expect(csv).not.toContain("unscoredLoopGoal");
});

it("ignores forged forwarding results and checks the selected data source again", async () => {
  const test = submission();
  const file = evidence(forwardExample());
  const lab = file.project.computerPath.processor!.forwarding!;
  lab.choices[3] = "wb"; // The newer result is in Memory.
  Object.assign(lab, {
    score: 8,
    passed: true,
    results: FORWARD_IDS.map((id) => ({ id, passed: true })),
  });
  expect(await test.grade(file, "json", "--through", "forwarding")).toBe(1);
  const result = test.read().results[0];
  expect(result.score).toBeLessThan(8);
  expect(result.tests).toContainEqual(
    expect.objectContaining({ id: "priority", status: "failed" }),
  );
  // A forwarding fault must not reduce the independent introductory score.
  expect(await test.grade(file)).toBe(0);
  expect(test.read().results[0].score).toBe(9);
});

it("distinguishes missing forwarding work from malformed uploads in a folder", async () => {
  const { dir, output } = submission();
  const grade = () =>
    run(["--computer", dir, "--through", "forwarding", "--format", "csv", "--output", output]);
  const invalid = evidence(forwardExample());
  invalid.project.computerPath.processor!.forwarding!.choices.pop();
  writeFileSync(join(dir, "broken.bitloom.json"), JSON.stringify(invalid));
  expect(await grade()).toBe(2);
  const [header, broken] = readFileSync(output, "utf8").split("\r\n");
  expect(header).toContain(FORWARD_IDS.map((id) => JSON.stringify(id)).join(","));
  expect(broken).toContain('"broken.bitloom.json","",8,"forwarding","invalid"');
  writeFileSync(join(dir, "intro.bitloom.json"), JSON.stringify(assembled()));
  const partial = evidence(forwardExample());
  // A constant output hides both faults even with a working forwarding table.
  partial.project.computerPath.processor!.forwarding!.source = "addi x10, x0, 1";
  writeFileSync(join(dir, "partial.bitloom.json"), JSON.stringify(partial));
  writeFileSync(join(dir, "full.bitloom.json"), JSON.stringify(evidence(forwardExample())));
  expect(await grade()).toBe(2);
  const csv = readFileSync(output, "utf8");
  expect(csv).toContain(
    '"full.bitloom.json",8,8,"forwarding",' + Array(8).fill('"passed"').join(","),
  );
  expect(csv).toContain(
    '"intro.bitloom.json",0,8,"forwarding",' + Array(8).fill('"missing"').join(","),
  );
  expect(csv).toContain(
    '"partial.bitloom.json",6,8,"forwarding",' + '"passed",'.repeat(6) + '"failed","failed"',
  );
  expect(csv).not.toContain("addi x10");
});

it.skipIf(process.platform === "win32")(
  "grades the packaged introductory and forwarding assignments with no repository at runtime",
  () => {
    const root = folder(),
      source = join(root, "source"),
      uploads = join(root, "submission");
    mkdirSync(source);
    mkdirSync(uploads);
    const env = { ...process.env, AUTOGRADER_ROOT: root };
    // Build from the actual CLI entry and run the shipped Gradescope wrapper in an isolated course directory.
    const bundler = join(process.cwd(), "node_modules", ".bin", "esbuild");
    execFileSync(bundler, [
      "src/main.ts",
      "--bundle",
      "--platform=node",
      "--format=esm",
      "--define:__FORGE_GRADER_BUNDLE__=true",
      "--log-level=error",
      "--outfile=" + join(root, "dist", "forge-grade.mjs"),
    ]);
    mkdirSync(join(root, "gradescope"));
    for (const script of ["run_autograder", "setup.sh"])
      copyFileSync(join(process.cwd(), "gradescope", script), join(root, "gradescope", script));
    function unpack(through: string) {
      execFileSync(
        "bash",
        [join(process.cwd(), "gradescope", "make-autograder.sh"), "--computer", through],
        { cwd: root },
      );
      execFileSync("unzip", ["-oq", join(root, "computer-autograder.zip"), "-d", source]);
      expect(readFileSync(join(source, "computer-through.txt"), "utf8").trim()).toBe(through);
    }
    function assess() {
      execFileSync("bash", [join(source, "run_autograder")], {
        env,
        cwd: root,
      });
      const result = join(root, "results/results.json");
      expect(existsSync(result)).toBe(true);
      return JSON.parse(readFileSync(result, "utf8"));
    }
    unpack("half");
    expect(assess()).toMatchObject({ score: 0, tests: [] });
    const file = join(uploads, "my computer.bitloom.json");
    writeFileSync(file, JSON.stringify(assembled("half")));
    expect(assess().score).toBe(3);
    writeFileSync(file, "broken");
    expect(assess()).toMatchObject({ score: 0, tests: [] });
    writeFileSync(join(uploads, "second.bitloom.json"), JSON.stringify(assembled()));
    expect(assess().output).toContain("exactly one");
    rmSync(file);
    unpack("forwarding");
    const missing = assess();
    expect(missing.score).toBe(0);
    expect(missing.tests).toHaveLength(8);
    writeFileSync(join(uploads, "second.bitloom.json"), JSON.stringify(evidence(forwardExample())));
    const full = assess();
    expect(full.score).toBe(8);
    expect(full.tests).toHaveLength(8);
  },
);
