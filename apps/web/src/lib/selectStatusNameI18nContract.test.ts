import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("select/code status names i18n", () => {
  it("uses componentDisplayName for code/select status", () => {
    expect(app).toMatch(
      /status\.codeComponent", localeId\(\)\)\.replace\("\{name\}", componentDisplayName\(c\)\)/,
    );
    expect(app).toMatch(
      /status\.selectedName", localeId\(\)\)\.replace\("\{name\}", componentDisplayName\(c\)\)/,
    );
    expect(app).not.toMatch(
      /status\.codeComponent", localeId\(\)\)\.replace\("\{name\}", c\.label \|\| c\.typeId\)/,
    );
    expect(app).not.toMatch(
      /status\.selectedName", localeId\(\)\)\.replace\("\{name\}", c\.label \|\| c\.typeId\)/,
    );
  });
});
