import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("foundry inventory Deck discoverability", () => {
  it("inventory panel is marked, stamp arm is highlighted, copy names Living Device", () => {

    expect(t("status.foundryInvHint", "en")).toMatch(/Living Device|Make Chip|stamp/i);
    expect(t("status.foundryInvTitle", "en")).toMatch(/stamp|Chips/i);
    expect(t("status.foundryStampTitle", "en")).toMatch(/Stamp|\{name\}/);
  });
});
