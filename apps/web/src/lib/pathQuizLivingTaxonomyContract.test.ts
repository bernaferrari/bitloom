import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("path quiz pool taxonomy + Living Device honesty", () => {
  it("hazard/ALU/RV path items leave combinational_hdl and name Living Device", () => {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "quiz2Bank.ts"), "utf8");
    // extract PATH_POOL block
    const m = src.match(/const PATH_POOL[\s\S]*?\n\];/);
    expect(m).toBeTruthy();
    const pool = m![0];
    for (const id of ["path.load_use", "path.cpi_data", "path.alu_bit", "path.rv_fetch"]) {
      const i = pool.indexOf(`bankId: "${id}"`);
      expect(i, id).toBeGreaterThanOrEqual(0);
      const chunk = pool.slice(Math.max(0, i - 160), i + 220);
      expect(chunk, id).toMatch(/domainId:\s*"microarchitecture"/);
      expect(chunk, id).not.toMatch(/domainId:\s*"combinational_hdl"/);
    }
    // prompts stamp Living Device
    const prompts = [...pool.matchAll(/prompt:\s*"([^"]+)"/g)].map((x) => x[1]);
    expect(prompts.length).toBeGreaterThan(5);
    for (const p of prompts) {
      expect(p).toMatch(/Living Device/i);
    }
  });
});
