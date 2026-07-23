import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const css = readFileSync(join(here, "../app.css"), "utf8");

describe("foundry inventory Deck discoverability", () => {
  it("inventory panel is marked, stamp arm is highlighted, copy names Living Device", () => {
    expect(app).toMatch(/data-foundry-inventory/);
    expect(app).toMatch(/data-foundry-inventory-panel|data-foundry-stamp-chip/);
    expect(app).toMatch(/data-stamp-armed/);
    expect(app).toMatch(/text-\[10px\]/);
    expect(css).toMatch(/\[data-foundry-inventory/);
    expect(css).toMatch(/data-stamp-armed/);
    expect(css).toMatch(/min-height:\s*2rem/);
    expect(t("status.foundryInvHint", "en")).toMatch(/Living Device|Make Chip|stamp/i);
    expect(t("status.foundryInvTitle", "en")).toMatch(/stamp|Chips/i);
    expect(t("status.foundryStampTitle", "en")).toMatch(/Stamp|\{name\}/);
  });
});
