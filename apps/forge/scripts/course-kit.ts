// The upper-level handout includes solutions to the nine introductory circuits.
// Keep the advanced starter, instructor key and assessment tools out of the first lab.
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  chmodSync,
  cpSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { rehearsal } from "./rehearsal";
import { forwardExample, forwardStarter } from "./forwardExample";
import { completedPath } from "../src/campaign/exampleComputer";
import { evidence } from "../src/campaign/evidence";
import { studentRVSource } from "../src/campaign/rvBridge";
import { correctChain } from "../src/campaign/wide";

const root = resolve(import.meta.dirname, "..");
const out = join(root, "dist-portable");
const temp = mkdtempSync(join(tmpdir(), "bitloom-course-"));
const grader = resolve(root, "../forge-grader");
const docs = resolve(root, "../../docs/forge");
const zip = (folder: string, name: string) => {
  const output = join(temp, name + ".zip");
  execFileSync("zip", ["-qr", output, folder], { cwd: temp });
  execFileSync("unzip", ["-tq", output]);
  copyFileSync(output, join(out, name + ".zip"));
};
try {
  const first = join(temp, "First-Lab");
  mkdirSync(first);
  copyFileSync(join(out, "Bitloom.html"), join(first, "Bitloom.html"));
  copyFileSync(join(root, "scripts/first-lab.html"), join(first, "index.html"));
  zip("First-Lab", "Bitloom-First-Lab");

  const lab = join(temp, "Processor-Lab");
  mkdirSync(lab);
  const p = completedPath();
  p.computerPath.explanation =
    "Instructor sample for the processor lab. Both operands are positive but the sign bit of the result is set.";
  writeFileSync(join(lab, "processor-start.bitloom.json"), JSON.stringify(evidence(p), null, 2));
  copyFileSync(join(out, "Bitloom.html"), join(lab, "Bitloom.html"));
  copyFileSync(join(root, "scripts/processor-start.html"), join(lab, "index.html"));
  for (const name of ["hdl-lab.md", "processor-lab.md"])
    copyFileSync(join(docs, name), join(lab, name));
  zip("Processor-Lab", "Bitloom-Processor-Lab");

  const forwarding = join(temp, "Forwarding-Lab");
  mkdirSync(forwarding);
  copyFileSync(join(out, "Bitloom.html"), join(forwarding, "Bitloom.html"));
  copyFileSync(join(root, "scripts/forwarding-start.html"), join(forwarding, "index.html"));
  writeFileSync(
    join(forwarding, "forwarding-start.bitloom.json"),
    JSON.stringify(evidence(forwardStarter()), null, 2),
  );
  zip("Forwarding-Lab", "Bitloom-Forwarding-Lab");

  const branch = join(temp, "Branch-Lab");
  mkdirSync(branch);
  for (const file of ["LAB.md", "starter.forge.json", "practice.txt"])
    copyFileSync(join(grader, "examples/alu32/student", file), join(branch, file));
  copyFileSync(join(out, "Bitloom.html"), join(branch, "Bitloom.html"));
  zip("Branch-Lab", "Bitloom-Branch-Lab");
  execFileSync("pnpm", ["pack:computer", "half"], { cwd: grader, stdio: "inherit" });
  copyFileSync(join(grader, "computer-autograder.zip"), join(temp, "first-lab-autograder.zip"));
  execFileSync("bash", ["gradescope/make-autograder.sh", "--computer", "forwarding"], {
    cwd: grader,
    stdio: "inherit",
  });
  copyFileSync(join(grader, "computer-autograder.zip"), join(temp, "forwarding-autograder.zip"));
  execFileSync("bash", ["gradescope/make-autograder.sh", "--computer"], {
    cwd: grader,
    stdio: "inherit",
  });
  const kit = join(temp, "Bitloom-Lab");
  execFileSync(process.execPath, ["scripts/pilot/package.mjs", kit], {
    cwd: root,
    stdio: "inherit",
  });
  const page = join(kit, "index.html");
  const links = readFileSync(join(root, "scripts/pilot/course-links.html"), "utf8");
  writeFileSync(
    page,
    readFileSync(page, "utf8").replace("<h2>Classroom studies", links + "<h2>Classroom studies"),
  );
  copyFileSync(join(out, "Bitloom-First-Lab.zip"), join(kit, "Bitloom-First-Lab.zip"));
  copyFileSync(join(temp, "first-lab-autograder.zip"), join(kit, "first-lab-autograder.zip"));
  const samples = join(kit, "Rehearsal");
  mkdirSync(samples);
  for (const [name, work] of Object.entries(rehearsal()))
    writeFileSync(join(samples, name + ".bitloom.json"), JSON.stringify(work, null, 2));
  copyFileSync(join(out, "Bitloom-Processor-Lab.zip"), join(kit, "Bitloom-Processor-Lab.zip"));
  copyFileSync(join(out, "Bitloom-Forwarding-Lab.zip"), join(kit, "Bitloom-Forwarding-Lab.zip"));
  copyFileSync(join(temp, "forwarding-autograder.zip"), join(kit, "forwarding-autograder.zip"));
  copyFileSync(join(out, "Bitloom-Branch-Lab.zip"), join(kit, "Bitloom-Branch-Lab.zip"));
  for (const name of [
    "first-lab.md",
    "computer-grading.md",
    "processor-lab.md",
    "hdl-lab.md",
    "processor-instructor.md",
    "forwarding-instructor.md",
    "alu32-transfer.md",
  ])
    copyFileSync(join(docs, name), join(kit, name));
  copyFileSync(join(grader, "dist/forge-grade.mjs"), join(kit, "forge-grade.mjs"));
  copyFileSync(join(grader, "computer-autograder.zip"), join(kit, "computer-autograder.zip"));
  cpSync(join(grader, "examples/alu32"), join(kit, "alu32"), { recursive: true });
  const branchGrader = join(temp, "branch-grader");
  mkdirSync(branchGrader);
  for (const file of ["setup.sh", "run_autograder"]) {
    copyFileSync(join(grader, "gradescope", file), join(branchGrader, file));
    chmodSync(join(branchGrader, file), 0o755);
  }
  copyFileSync(join(kit, "forge-grade.mjs"), join(branchGrader, "forge-grade.mjs"));
  copyFileSync(join(kit, "alu32/instructor/tests.json"), join(branchGrader, "tests.json"));
  execFileSync(
    "zip",
    [
      "-q",
      join(kit, "branch-autograder.zip"),
      "setup.sh",
      "run_autograder",
      "forge-grade.mjs",
      "tests.json",
    ],
    { cwd: branchGrader },
  );
  execFileSync(process.execPath, ["alu32/instructor/verify.mjs"], { cwd: kit, stdio: "inherit" });
  p.computerPath.processor = {
    chain: [...correctChain],
    source: studentRVSource.replace("x2, x0, 4", "x2, x0, 6"),
    prediction: "16",
    explanation:
      "Instructor sample. At cycle 32, byte 0 evicts byte 16 from line 0 with four lines. With sixteen lines byte 16 occupies line 4 and the read of byte 0 hits.",
  };
  writeFileSync(join(kit, "instructor-example.bitloom.json"), JSON.stringify(evidence(p), null, 2));
  execFileSync(
    process.execPath,
    ["forge-grade.mjs", "--computer", "instructor-example.bitloom.json"],
    { cwd: kit, stdio: "inherit" },
  );
  writeFileSync(
    join(kit, "forwarding-example.bitloom.json"),
    JSON.stringify(evidence(forwardExample()), null, 2),
  );
  execFileSync(
    process.execPath,
    ["forge-grade.mjs", "--computer", "forwarding-example.bitloom.json", "--through", "forwarding"],
    { cwd: kit, stdio: "inherit" },
  );
  zip("Bitloom-Lab", "Bitloom-Teaching-Kit");
  console.log("Verified the student and instructor archives in " + out);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
