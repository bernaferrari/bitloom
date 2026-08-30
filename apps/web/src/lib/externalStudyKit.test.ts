import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const emptyArtifact = join(root, "test-vectors/external-study.empty.json");

describe("external validation kit", () => {
  it("validates the no-participant template and makes no outcome claim", () => {
    const validation = execFileSync(
      process.execPath,
      [join(root, "scripts/validate-external-study.mjs"), emptyArtifact],
      { encoding: "utf8" },
    );
    expect(validation).toContain("0 participants, 0 sessions");

    const result = JSON.parse(
      execFileSync(
        process.execPath,
        [join(root, "scripts/analyze-external-study.mjs"), emptyArtifact],
        { encoding: "utf8" },
      ),
    ) as {
      note: string;
      n: { participants: number; sessions: number; tasks: number };
      taskSuccess: { estimate: number | null };
      catastrophicErrors: { estimate: number | null };
      sus: { estimate: number | null };
      transferByPhase: Record<string, unknown>;
    };
    expect(result.note).toMatch(/No participant data/);
    expect(result.n).toEqual({ participants: 0, sessions: 0, tasks: 0 });
    expect(result.taskSuccess.estimate).toBeNull();
    expect(result.catastrophicErrors.estimate).toBeNull();
    expect(result.sus.estimate).toBeNull();
    expect(result.transferByPhase).toEqual({});
  });

  it("keeps the schema free of direct identifiers and free-form responses", () => {
    const schema = JSON.parse(
      readFileSync(join(root, "test-vectors/external-study.schema.json"), "utf8"),
    ) as { properties?: Record<string, unknown> };
    const keys: string[] = [];
    const collect = (value: unknown) => {
      if (!value || typeof value !== "object") return;
      for (const [key, child] of Object.entries(value)) {
        if (key === "properties" && child && typeof child === "object") {
          keys.push(...Object.keys(child));
        }
        collect(child);
      }
    };
    collect(schema);
    expect(keys).not.toEqual(
      expect.arrayContaining(["email", "phone", "address", "name", "freeText"]),
    );
  });
});
