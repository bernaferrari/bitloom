import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("design name placeholder + typeId aria", () => {
  it("does not reuse layer placeholder for part labels", () => {
    expect(app).toMatch(/design\.namePlaceholder/);
    expect(app).not.toMatch(
      /value=\{c\(\)\.label \?\? ""\}\s*\n\s*placeholder=\{t\("layers\.namePlaceholder"/,
    );
    expect(app).toMatch(/insp\.typeIdAria/);
    expect(t("design.namePlaceholder", "pt-BR")).toMatch(/peça|peca|Nome/i);
    expect(t("design.namePlaceholder", "pt-BR")).not.toMatch(/camada/i);
    expect(t("insp.typeIdAria", "pt-BR")).toMatch(/tipo|\{id\}|\{name\}/i);
  });
});
