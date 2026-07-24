import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { preferredLabCoachTab } from "./labCoachPolicy";
import { t } from "./i18n";

describe("preferred coach tabs open Living Device instrument status", () => {
  it("openMission uses preferredLabCoachTab + coachTabOpen for remaining labs", () => {
    expect(preferredLabCoachTab("sf.mux21")).toBe("mux");
    expect(preferredLabCoachTab("sf.half-add")).toBe("add");
    expect(preferredLabCoachTab("sf.kmap2")).toBe("kmap");
    expect(preferredLabCoachTab("sf.voltage")).toBe("volt");
    expect(preferredLabCoachTab("sf.cmos-inv")).toBe("cmos");
    expect(preferredLabCoachTab("sf.cla-idea")).toBe("cla");
    expect(preferredLabCoachTab("sf.rom-lut")).toBe("rom");
    expect(preferredLabCoachTab("sf.meta-sync")).toBe("meta");
    expect(preferredLabCoachTab("sf.timing-delay")).toBe("delay");
    expect(preferredLabCoachTab("sf.code-and")).toBe("hdl");
    expect(preferredLabCoachTab("sf.mutex-light")).toBe("mutex");
    expect(preferredLabCoachTab("sf.pri-enc")).toBe("pri");
    expect(preferredLabCoachTab("sf.sr-nor")).toBe("sr");
    expect(preferredLabCoachTab("sf.counter4")).toBe("cnt");
    expect(preferredLabCoachTab("sf.gray2")).toBe("gray");
    expect(preferredLabCoachTab("sf.fp-order")).toBe("fp");
    expect(preferredLabCoachTab("sf.path-synth")).toBe("syn");

    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    expect(app).toMatch(/preferredLabCoachTab/);
    expect(app).toMatch(/status\.coachTabOpen/);
    expect(app).toMatch(/function coachScrollSelector/);
    expect(app).toMatch(/data-mux-coach|data-add-coach|data-kmap-coach|data-volt-coach/);
    expect(t("status.coachTabOpen", "en")).toMatch(/Living Device/i);
    expect(t("status.coachTabOpen", "en")).toMatch(/\{tab\}|instrument|Test/i);
    expect(t("status.coachTabOpen", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("coach.tab.mux", "en")).toMatch(/Mux/i);
    expect(t("coach.tab.volt", "en")).toMatch(/Volt/i);
  });
});
