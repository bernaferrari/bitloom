import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

describe("Gate-2 path result handoff + achievements FAQ/store", () => {
  it("path exam results use Gate-2 tips; achievements FAQ names Transfer complete; store tracks it", () => {
    for (const k of [
      "exam.pathPassGoal",
      "exam.pathPassBlurb",
      "exam.pathFailGoal",
      "exam.pathFailBlurb",
      "exam.pathLivingLabsBlurb",
    ] as const) {
      expect(t(k, "en")).toMatch(/^Law:/);
      expect(t(k, "pt-BR")).toMatch(/^Lei:/);
      expect(t(k, "en")).toMatch(/Living Device|Gate-2|MESI|ROB|3C|transfer/i);
      expect(t(k, "pt-BR")).toMatch(/Dispositivo Vivo|Gate-2|MESI|ROB|3C|transfer/i);
    }

    const ap = readFileSync(join(__dirname, "../editor/AssessmentPanel.tsx"), "utf8");
    expect(ap).toMatch(/exam\.pathPassGoal/);
    expect(ap).toMatch(/exam\.pathFailGoal/);
    expect(ap).toMatch(/data-exam-path-gate2-tip/);
    expect(ap).toMatch(/coach\.gate2Transfer/);
    expect(ap).toMatch(/mode\(\) === "path"/);
    expect(ap).toMatch(/livingLabsForWeakDomains/);

    const ach = supportFaqItems("en").find((x) => x.id === "achievements")!.a;
    expect(ach).toMatch(/Transfer complete|Gate-2 path/i);
    expect(ach).toMatch(/Living Device/);
    expect(ach).toMatch(/AppID|local/i);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "achievements")!.a).toMatch(
      /Transferência completa|Gate-2/i,
    );

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    const storePt = readFileSync(
      join(__dirname, "../../../desktop/steam/STORE_PAGE.pt-BR.md"),
      "utf8",
    );
    expect(store).toMatch(/Transfer complete|Gate-2 path/i);
    expect(storePt).toMatch(/Transferência completa|Gate-2/i);
  });
});
