import { describe, expect, it } from "vitest";
import { messageKeys } from "./i18n";

describe("i18n EN/pt-BR catalog parity", () => {
  it("keeps EN and pt-BR key sets aligned", () => {
    const en = new Set(messageKeys("en"));
    const pt = new Set(messageKeys("pt-BR"));
    const enOnly = [...en].filter((k) => !pt.has(k)).sort();
    const ptOnly = [...pt].filter((k) => !en.has(k)).sort();
    expect(enOnly, enOnly.join(",")).toEqual([]);
    expect(ptOnly, ptOnly.join(",")).toEqual([]);
    expect(en.size).toBeGreaterThan(500);
    expect(pt.size).toBe(en.size);
  });
});
