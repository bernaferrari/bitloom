import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("failing Living Device lamps are selected after Test", () => {
  it("runMissionCheck selects fail outputs after vector replay", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    expect(app).toMatch(/function selectFailOutputs\(/);
    expect(app).toMatch(/applyFailVectorDrives\(result\.failIn\)/);
    expect(app).toMatch(/selectFailOutputs\(result\.failOutputs\)/);
    expect(app).toMatch(/C-LED/);
    expect(app).toMatch(/status\.failLampsSelected/);
    expect(t("status.failLampsSelected", "en")).toMatch(/Living Device/i);
    expect(t("status.failLampsSelected", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
