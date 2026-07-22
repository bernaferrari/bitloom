import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  delayedStatus,
  delayedStatusSuffix,
  formatDelayedCountdown,
  markCertFinishedForDelay,
  markDelayedComplete,
} from "./delayedRetrieval";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("delayed countdown i18n", () => {
  beforeEach(() => {
    localStorage.removeItem("circuit-studio.delayed.v1");
    localStorage.removeItem("circuit-studio.delayed.debug");
  });

  it("formats locked/ready/done in en and pt-BR; Home uses helpers", () => {
    expect(delayedStatus()).toBe("locked_no_cert");
    expect(formatDelayedCountdown(Date.now(), "en")).toMatch(/After cert/i);
    expect(formatDelayedCountdown(Date.now(), "pt-BR")).toMatch(/Após|cert/i);
    expect(delayedStatusSuffix(Date.now(), "en")).toBe("");
    markCertFinishedForDelay();
    expect(delayedStatus()).toBe("cooldown");
    expect(delayedStatusSuffix(Date.now(), "en")).toBe(" left");
    expect(delayedStatusSuffix(Date.now(), "pt-BR")).toBe(" restantes");
    localStorage.setItem("circuit-studio.delayed.debug", "1");
    expect(delayedStatus()).toBe("ready");
    expect(formatDelayedCountdown(Date.now(), "pt-BR")).toMatch(/Pronto|Ready/i);
    expect(delayedStatusSuffix(Date.now(), "pt-BR")).toMatch(/abrir|open/i);
    markDelayedComplete();
    expect(formatDelayedCountdown(Date.now(), "pt-BR")).toMatch(/Concluído|Complete/i);
    expect(home).toMatch(/formatDelayedCountdown\(Date\.now\(\), localeId\(\)\)/);
    expect(home).toMatch(/delayedStatusSuffix\(/);
    expect(home).not.toMatch(/\? " · open"/);
    expect(home).not.toMatch(/\? " left"/);
  });
});
