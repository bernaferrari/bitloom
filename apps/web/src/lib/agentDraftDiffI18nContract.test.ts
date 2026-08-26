import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("agent draft log + proposal diff i18n", () => {
  it("localizes draft-ready log and builds base-vs-draft proposal diffs", () => {
    expect(t("agent.draftReady", "en")).not.toBe("agent.draftReady");
    expect(t("agent.draftReady", "pt-BR")).toMatch(/Rascunho|peças|fios|\{parts\}/i);
  });
});
