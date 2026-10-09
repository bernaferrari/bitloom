import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEVICE_KEY,
  getDeviceId,
  getDisplayName,
  isValidDeviceId,
  sanitizeName,
  setDeviceId,
  setDisplayName,
} from "./device";
import { MemoryStorage } from "./testkit";

let store: MemoryStorage;
beforeEach(() => {
  store = new MemoryStorage();
  vi.stubGlobal("localStorage", store);
});
afterEach(() => vi.unstubAllGlobals());

describe("device", () => {
  it("creates one stable UUID", () => {
    const a = getDeviceId();
    expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(getDeviceId()).toBe(a);
    expect(store.getItem(DEVICE_KEY)).toBe(a);
    expect(isValidDeviceId(a)).toBe(true);
  });

  it("replaces a corrupt stored id", () => {
    store.setItem(DEVICE_KEY, "nope");
    expect(isValidDeviceId(getDeviceId())).toBe(true);
  });

  it("accepts only well-formed sync codes", () => {
    expect(setDeviceId("short")).toBe(false);
    expect(setDeviceId(" bbbbbbbb-2222-4222-8222-bbbbbbbbbbbb ")).toBe(true);
    expect(getDeviceId()).toBe("bbbbbbbb-2222-4222-8222-bbbbbbbbbbbb");
  });

  it("sanitises display names", () => {
    expect(sanitizeName("  <Ada>\u202E\u200B  Lovelace  ")).toBe("Ada Lovelace");
    expect(Array.from(sanitizeName("x".repeat(40)))).toHaveLength(24);
    expect(setDisplayName("  Bob ")).toBe("Bob");
    expect(getDisplayName()).toBe("Bob");
    setDisplayName("   ");
    expect(getDisplayName()).toBe("");
  });

  it("works without storage", () => {
    vi.stubGlobal("localStorage", {
      getItem() {
        throw new Error("denied");
      },
      setItem() {
        throw new Error("denied");
      },
    });
    const a = getDeviceId();
    expect(getDeviceId()).toBe(a);
  });
});
