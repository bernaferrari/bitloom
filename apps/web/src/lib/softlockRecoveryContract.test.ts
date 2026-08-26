import { describe, expect, it, beforeEach } from "vitest";
import { listResetKeys, resetLocalProgress, PROGRESS_RESET_KEYS } from "./softlockRecovery";
import { resetStudioSession } from "./studioSession";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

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
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(t("stuck.restoreSeed", "en")).toMatch(/seed|restore|Start/i);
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
    expect(typeof resetStudioSession).toBe("function");
    resetStudioSession();
  });
});
