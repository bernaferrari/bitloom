import { describe, expect, it } from "vitest";
import { DOMAINS, SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { domainCopy } from "./foundryCopy";
import { blueprintCopy } from "./blueprintCopy";

describe("domain halls + blueprint desks name Living Device", () => {
  it("gate-1 domain blurbs and closed-tool blueprint prompts stay Living Device honest", () => {
    for (const id of [
      "digital_abstraction",
      "boolean_algebra",
      "cmos",
      "combinational_hdl",
      "sequential_timing",
      "fsm",
    ]) {
      const d = DOMAINS.find((x) => x.id === id)!;
      expect(d.blurb, id).toMatch(/Living Device/i);
      expect(domainCopy(id, "en", d).blurb, id).toMatch(/Living Device/i);
      expect(domainCopy(id, "pt-BR", d).blurb, id).toMatch(/Dispositivo Vivo/i);
    }

    const desks = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint" && c.blueprint?.prompt);
    expect(desks.length).toBeGreaterThan(5);
    for (const c of desks.slice(0, 12)) {
      expect(c.blueprint!.prompt, c.id).toMatch(/Living Device/i);
      const bp = blueprintCopy(c.id, "en", {
        prompt: c.blueprint!.prompt,
        hint: c.blueprint!.hint,
      });
      expect(`${bp.prompt} ${bp.hint ?? ""}`, c.id).toMatch(/Living Device/i);
      const pt = blueprintCopy(c.id, "pt-BR", {
        prompt: c.blueprint!.prompt,
        hint: c.blueprint!.hint,
      });
      // PT may tag hint trailer so exam prompts stay phrase-clean
      expect(`${pt.prompt} ${pt.hint ?? ""}`, c.id).toMatch(/Dispositivo Vivo/i);
    }
  });
});
