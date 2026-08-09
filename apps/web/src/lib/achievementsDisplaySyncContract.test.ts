import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { achievementCopyCoverageIds } from "./achievementCopy";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

function parseCsv(text: string): Record<string, string>[] {
  const lines = text.trim().split(/\r?\n/);
  const headerLine = lines[0];
  if (!headerLine) return [];
  const headers = headerLine.split(",");
  return lines.slice(1).map((line) => {
    const cols = line.split(",");
    const row: Record<string, string> = {};
    headers.forEach((h, i) => {
      row[h] = cols[i] ?? "";
    });
    return row;
  });
}

describe("achievements map + pt-BR display pack + steamworks CSV sync", () => {
  it("keeps appid 0 honest and local_id sets aligned across map/display/csv/copy", () => {
    const map = JSON.parse(
      readFileSync(join(root, "apps/desktop/steam/achievements.map.json"), "utf8"),
    );
    const disp = JSON.parse(
      readFileSync(join(root, "apps/desktop/steam/achievements.display.pt-BR.json"), "utf8"),
    );
    const csvRows = parseCsv(
      readFileSync(join(root, "apps/desktop/steam/achievements.steamworks_import.csv"), "utf8"),
    );
    expect(map.appid).toBe(0);
    const mapIds = (map.achievements || []).map(
      (a: { local_id?: string; id?: string }) => a.local_id || a.id,
    );
    const dispIds = (disp.achievements || []).map((a: { local_id: string }) => a.local_id);
    const csvIds = csvRows.map((r) => r.local_id);
    expect(mapIds.length).toBeGreaterThan(20);
    expect(new Set(mapIds)).toEqual(new Set(dispIds));
    expect(new Set(mapIds)).toEqual(new Set(csvIds));
    const copyIds = new Set(achievementCopyCoverageIds());
    for (const id of dispIds) {
      expect(copyIds.has(id), id).toBe(true);
      const row = disp.achievements.find((a: { local_id: string }) => a.local_id === id);
      const csv = csvRows.find((r) => r.local_id === id)!;
      expect(row.display_pt_BR.length, id).toBeGreaterThan(2);
      expect(row.blurb_pt_BR.length, id).toBeGreaterThan(4);
      expect(row.blurb_pt_BR, id).not.toMatch(/comissão/i);
      expect(csv.description_pt_BR, id).not.toMatch(/comissão/i);
      expect(csv.description_en, id).not.toMatch(/\bcommission\b/i);
      expect(csv.description_en, id).not.toMatch(/^Clear the /);
      expect(csv.display_name_pt_BR, id).toBe(row.display_pt_BR);
      expect(csv.description_pt_BR, id).toBe(row.blurb_pt_BR);
      expect(csv.api_name, id).toMatch(/^ACH_/);
    }
    expect(csvRows.find((r) => r.local_id === "first_light")!.description_en).toMatch(/Complete the inverter/i);
  });
});
