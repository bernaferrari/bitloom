
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("postboss coach hidden after clear", () => {
  it("suppresses coach while clearedToast is up and when mission is done", () => {
    expect(app).toMatch(/data-postboss-coach/);
    expect(app).toMatch(/if \(clearedToast\(\)\) return false/);
    expect(app).toMatch(/done\.has\(m\.id\)\) return false/);
    expect(app).toMatch(/completedMissions\(\)/);
  });
});
