import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");
const faq = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.pt-BR.md"), "utf8");

describe("depot SUPPORT_FAQ.pt-BR stranger chrome", () => {
  it("uses Início/Ajustes and frames softlock with trava", () => {
    expect(faq).toMatch(/Início/);
    expect(faq).toMatch(/Ajustes|Suporte/);
    expect(faq.toLowerCase()).toMatch(/trava/);
    expect(faq).not.toMatch(/\bHome\b/);
    expect(faq).not.toMatch(/\bSettings\b/);
    expect(faq).toMatch(/Mostrar respostas/);
    expect(faq).toMatch(/#support/);
  });
});
