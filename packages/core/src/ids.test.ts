import { describe, expect, it } from "vitest";
import {
  assertProductId,
  createCircuitId,
  createId,
  createProjectId,
  isProductId,
} from "./ids";
import { PROJECT_SCHEMA_VERSION } from "./schema";

describe("createId", () => {
  it("produces cs_ + 26 crockford chars", () => {
    const id = createId(() => 0);
    expect(id.startsWith("cs_")).toBe(true);
    expect(id.length).toBe(3 + 26);
    expect(isProductId(id)).toBe(true);
  });

  it("is deterministic given fixed random suffix", () => {
    const a = createId(() => 0.5);
    const b = createId(() => 0.5);
    expect(a.slice(-16)).toBe(b.slice(-16));
  });

  it("brands project and circuit ids as strings", () => {
    const p = createProjectId(() => 0);
    const c = createCircuitId(() => 0);
    expect(isProductId(p)).toBe(true);
    expect(isProductId(c)).toBe(true);
  });
});

describe("assertProductId", () => {
  it("accepts valid ids", () => {
    expect(() => assertProductId(createId(() => 0))).not.toThrow();
  });

  it("rejects garbage", () => {
    expect(() => assertProductId("nope")).toThrow(/Invalid id/);
  });
});

describe("schema", () => {
  it("starts at version 1", () => {
    expect(PROJECT_SCHEMA_VERSION).toBe(1);
  });
});
