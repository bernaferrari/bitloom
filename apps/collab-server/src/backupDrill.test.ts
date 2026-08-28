import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { describe, expect, it } from "vitest";

const execFileAsync = promisify(execFile);
const serverRoot = join(import.meta.dirname, "..");
const tsxBin = join(serverRoot, "node_modules", ".bin", "tsx");

function runDrill(extraArguments: string[] = []) {
  return execFileAsync(tsxBin, ["src/backupDrill.ts", ...extraArguments], {
    cwd: serverRoot,
    timeout: 60_000,
  });
}

describe("backup drill artifact flag", () => {
  it("archives the verdict via --out while stdout stays unchanged", async () => {
    const directory = await mkdtemp(join(tmpdir(), "backup-drill-test-"));
    const artifact = join(directory, "drill-verdict.json");
    try {
      const { stdout } = await runDrill(["--out", artifact]);
      const archived = JSON.parse(await readFile(artifact, "utf8"));
      expect(archived).toMatchObject({
        schema: "collaboration-backup-drill-v1",
        status: "pass",
        restored: { components: 2, wires: 1, editorRole: "editor" },
      });
      expect(stdout).toContain('"status": "pass"');
      expect(stdout).toContain(`artifact written to ${artifact}`);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("still prints the bare verdict to stdout without --out", async () => {
    const { stdout } = await runDrill();
    expect(JSON.parse(stdout)).toMatchObject({
      schema: "collaboration-backup-drill-v1",
      status: "pass",
    });
  });
});
