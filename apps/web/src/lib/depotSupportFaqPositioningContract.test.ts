import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const steamDir = join(root, "apps/desktop/steam");

function readFaq(fileName: string): string {
  return readFileSync(join(steamDir, fileName), "utf8");
}

describe("Steam support FAQ positioning", () => {
  it.each([
    ["English", "SUPPORT_FAQ.md", /same project/i],
    ["Portuguese", "SUPPORT_FAQ.pt-BR.md", /mesmo projeto/i],
  ])("keeps %s aligned with the shared-project model", (_locale, fileName, sharedProject) => {
    const faq = readFaq(fileName);

    expect(faq).toMatch(/\bPlay\b/);
    expect(faq).toMatch(/\bStudio\b/);
    expect(faq).toMatch(/\bClassroom\b/);
    expect(faq).toMatch(sharedProject);
    expect(faq).toMatch(/same simulator truth|mesma verdade do simulador/i);
    expect(faq).toMatch(/assignment|tarefa/i);
    expect(faq).toMatch(/backup/i);
    expect(faq).toMatch(/Logisim/);
    expect(faq).toMatch(/\.circ/);
  });

  it("does not ship the retired certification or catalog framing", () => {
    const faqs = [readFaq("SUPPORT_FAQ.md"), readFaq("SUPPORT_FAQ.pt-BR.md")].join("\n");

    expect(faqs).not.toMatch(
      /Gate[- ]?[12]|\bcertification\b|\bcertified\b|certificação|certificado|course catalog|catálogo|readiness badge|badge de prontidão|MIT loop|loop MIT|path(?:s)? unlock|caminho.*desbloq|\bcatalog(?:ue)?\b/i,
    );
  });
});
