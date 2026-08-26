import { describe, expect, it } from "vitest";
import { buildCoreRunSnap } from "./coreRunCoach";

describe("core-run coach i18n", () => {
  it("pt-BR blurbs teach register-state proof", () => {
    const armed = buildCoreRunSnap({
      demoId: "sum3",
      mode: "single",
      ran: false,
      locale: "pt-BR",
    });
    expect(armed.blurb.toLowerCase()).toMatch(/soma|x5|halt|constantes/);
    expect(armed.takeaway.toLowerCase()).toMatch(/run|core|papel|paper/);
    const load = buildCoreRunSnap({
      demoId: "load_use",
      mode: "pipe5",
      ran: false,
      locale: "pt-BR",
    });
    expect(load.blurb.toLowerCase()).toMatch(/load-use|stall|cpi/);
    const en = buildCoreRunSnap({
      demoId: "branch_count",
      mode: "single",
      ran: false,
      locale: "en",
    });
    expect(en.blurb).toMatch(/Branches steer PC/i);
  });
});
