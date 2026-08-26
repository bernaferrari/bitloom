import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId } from "./quiz2Bank";

describe("path quiz pool taxonomy + Living Device honesty", () => {
  it("hazard/ALU/RV path items leave combinational_hdl and name Living Device", () => {
    for (const id of ["path.load_use", "path.cpi_data", "path.alu_bit", "path.rv_fetch"] as const) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item?.domainId, id).toBe("microarchitecture");
      expect(item?.domainId, id).not.toBe("combinational_hdl");
      expect(item?.prompt, id).toMatch(/Living Device/i);
    }
  });
});
