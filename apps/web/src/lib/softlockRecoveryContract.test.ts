
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { listResetKeys, resetLocalProgress, PROGRESS_RESET_KEYS } from "./softlockRecovery";

const here = dirname(fileURLToPath(import.meta.url));
const homeSrc = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const faqSrc = readFileSync(join(here, "../../../desktop/steam/SUPPORT_FAQ.md"), "utf8");

describe("softlock recovery — stranger escape hatch", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it("clears progress keys without requiring AppID", () => {
    localStorage.setItem("circuit-studio.missions.v1", JSON.stringify({ completed: ["sf.blink"] }));
    localStorage.setItem("circuit-studio.campaign.v1", "{}");
    sessionStorage.setItem("cs:mission:p1", "sf.blink");
    const keys = listResetKeys("progress");
    expect(keys).toEqual(expect.arrayContaining([...PROGRESS_RESET_KEYS]));
    const { cleared } = resetLocalProgress("progress");
    expect(cleared).toEqual(expect.arrayContaining(["circuit-studio.missions.v1"]));
    expect(localStorage.getItem("circuit-studio.missions.v1")).toBeNull();
    expect(sessionStorage.getItem("cs:mission:p1")).toBeNull();
  });

  it("clears exam draft, weak domains, and core-lab progress keys", () => {
    localStorage.setItem("circuit-studio.examDraft.v1", JSON.stringify({ mode: "path" }));
    localStorage.setItem("circuit-studio.examWeakDomains", JSON.stringify(["cmos"]));
    localStorage.setItem("circuit-studio.coreLab.v1", "{}");
    expect(listResetKeys("progress")).toEqual(
      expect.arrayContaining([
        "circuit-studio.examDraft.v1",
        "circuit-studio.examWeakDomains",
        "circuit-studio.coreLab.v1",
      ]),
    );
    resetLocalProgress("progress");
    expect(localStorage.getItem("circuit-studio.examDraft.v1")).toBeNull();
    expect(localStorage.getItem("circuit-studio.examWeakDomains")).toBeNull();
    expect(localStorage.getItem("circuit-studio.coreLab.v1")).toBeNull();
  });

  it("clears lab-hint session pins that softlock Continue lab", () => {
    sessionStorage.setItem("cs:mission:p1", "sf.blink");
    sessionStorage.setItem("cs:labHint:p1", "{}");
    sessionStorage.setItem("cs:seed:p1", "1");
    resetLocalProgress("progress");
    expect(sessionStorage.getItem("cs:mission:p1")).toBeNull();
    expect(sessionStorage.getItem("cs:labHint:p1")).toBeNull();
    expect(sessionStorage.getItem("cs:seed:p1")).toBeNull();
  });


  it("home + settings + FAQ expose Start over", () => {
    expect(homeSrc).toMatch(/data-reset-progress/);
    expect(homeSrc).toMatch(/resetLocalProgress/);
    expect(homeSrc).toMatch(/home\.resetProgress|Start certification over|Start over|Recomeçar/);
    expect(appSrc).toMatch(/data-settings-reset-progress/);
    expect(appSrc).toMatch(/resetLocalProgress/);
    expect(appSrc).toMatch(/settings\.softlockBtn|Start certification over/);
    expect(faqSrc).toMatch(/Start certification over/);
    expect(faqSrc).toMatch(/Softlock escape|Restore seed/);
  });
});


  it("progress_and_prefs clears deck/a11y preference keys", () => {
    localStorage.setItem("circuit-studio.reduceMotion", "1");
    localStorage.setItem("circuit-studio.deck", "1");
    localStorage.setItem("circuit-studio.stayOnClear", "1");
    localStorage.setItem("circuit-studio.locale", "pt-BR");
    expect(listResetKeys("progress_and_prefs")).toEqual(
      expect.arrayContaining([
        "circuit-studio.reduceMotion",
        "circuit-studio.deck",
        "circuit-studio.stayOnClear",
        "circuit-studio.locale",
      ]),
    );
    resetLocalProgress("progress_and_prefs");
    expect(localStorage.getItem("circuit-studio.reduceMotion")).toBeNull();
    expect(localStorage.getItem("circuit-studio.deck")).toBeNull();
  });

describe("softlock recovery clears live session", () => {
  it("calls resetStudioSession from recovery module", () => {
    const src = readFileSync(join(here, "softlockRecovery.ts"), "utf8");
    expect(src).toMatch(/resetStudioSession/);
    expect(src).toMatch(/from "\.\/studioSession"/);
  });
});
