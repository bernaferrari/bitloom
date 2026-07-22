
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t, configuredLocale } from "./i18n";
import { humanizeNode } from "../editor/labels";

const here = dirname(fileURLToPath(import.meta.url));
const mp = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");
const labels = readFileSync(join(here, "../editor/labels.ts"), "utf8");

describe("mission skills + probe label i18n", () => {
  it("skills line and net fallbacks use t()", () => {
    expect(mp).toMatch(/mission\.skillsLine/);
    expect(mp).not.toMatch(/Skills \{readiness/);
    expect(labels).toMatch(/labels\.signal|labels\.netPin/);
    expect(labels).not.toMatch(/return "signal"/);
    expect(t("mission.skillsLine", "pt-BR")).toMatch(/Skills|\{ready\}/);
    // humanize empty
    expect(humanizeNode("")).toBe(t("labels.signal", configuredLocale()));
  });
});
