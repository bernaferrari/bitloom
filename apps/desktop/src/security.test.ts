import { describe, expect, it } from "vitest";
import {
  isAllowedExternalUrl,
  isTrustedRendererUrl,
  normalizeAchievementPayload,
  normalizeCrashPayload,
  normalizeFileOpenOptions,
  normalizeFileSavePayload,
  rendererContentSecurityPolicy,
} from "../electron/security";

describe("desktop security boundaries", () => {
  it("ships a restrictive renderer policy", () => {
    expect(rendererContentSecurityPolicy).toContain("default-src 'self'");
    expect(rendererContentSecurityPolicy).toContain("object-src 'none'");
    expect(rendererContentSecurityPolicy).toContain("frame-ancestors 'none'");
    expect(rendererContentSecurityPolicy).toContain("script-src 'self' 'wasm-unsafe-eval'");
    expect(rendererContentSecurityPolicy).not.toContain("script-src *");
  });
  it("allows only credential-free http(s) external links", () => {
    expect(isAllowedExternalUrl("https://signal-foundry.dev/docs")).toBe(true);
    expect(isAllowedExternalUrl("http://localhost:5173/help")).toBe(true);
    expect(isAllowedExternalUrl("file:///tmp/secret")).toBe(false);
    expect(isAllowedExternalUrl("javascript:alert(1)")).toBe(false);
    expect(isAllowedExternalUrl("https://user:pass@example.com")).toBe(false);
    expect(isAllowedExternalUrl("not a URL")).toBe(false);
  });

  it("bounds save payloads and keeps the suggested name path-free", () => {
    expect(
      normalizeFileSavePayload({ name: "backup.json", data: "{}", mime: "application/json" }),
    ).toEqual({
      name: "backup.json",
      data: "{}",
      mime: "application/json",
    });
    expect(normalizeFileSavePayload({ name: "../escape.json", data: "{}" })).toBeNull();
    expect(
      normalizeFileSavePayload({ name: "backup.json", data: new Uint8Array([1, 2]) }),
    ).toMatchObject({ name: "backup.json" });
    expect(
      normalizeFileSavePayload({ name: "backup.json", data: "x".repeat(16 * 1024 * 1024 + 1) }),
    ).toBeNull();
  });

  it("accepts only bounded open-file filter hints", () => {
    expect(normalizeFileOpenOptions({ accept: "application/json,.json" })).toEqual({
      accept: "application/json,.json",
    });
    expect(normalizeFileOpenOptions({ accept: "javascript:alert(1)" })).toBeNull();
    expect(normalizeFileOpenOptions({ accept: "x".repeat(129) })).toBeNull();
  });

  it("accepts packaged files and only the configured development origin", () => {
    expect(isTrustedRendererUrl("file:///Applications/Signal Foundry.app/index.html")).toBe(true);
    expect(
      isTrustedRendererUrl(
        "file:///Applications/Signal Foundry.app/dist-renderer/index.html",
        "http://localhost:5173",
        "/Applications/Signal Foundry.app/dist-renderer",
      ),
    ).toBe(true);
    expect(
      isTrustedRendererUrl(
        "file:///tmp/escape.html",
        "http://localhost:5173",
        "/Applications/Signal Foundry.app/dist-renderer",
      ),
    ).toBe(false);
    expect(isTrustedRendererUrl("http://localhost:5173/studio", "http://localhost:5173")).toBe(
      true,
    );
    expect(isTrustedRendererUrl("http://localhost:5174/studio", "http://localhost:5173")).toBe(
      false,
    );
    expect(isTrustedRendererUrl("https://evil.example", "http://localhost:5173")).toBe(false);
  });

  it("rejects malformed achievement payloads before touching disk or Steam", () => {
    expect(normalizeAchievementPayload({ id: "first_light", api: "ACH_FIRST_LIGHT" })).toEqual({
      id: "first_light",
      api: "ACH_FIRST_LIGHT",
    });
    expect(normalizeAchievementPayload({ id: "../../crashes", api: "ACH" })).toBeNull();
    expect(normalizeAchievementPayload({ id: "ok", api: "" })).toBeNull();
    expect(normalizeAchievementPayload({ id: "ok\0", api: "ACH" })).toBeNull();
  });

  it("bounds crash records and uses a safe timestamp fallback", () => {
    expect(normalizeCrashPayload({ message: "boom", at: Number.NaN }, 123)).toEqual({
      message: "boom",
      at: 123,
    });
    expect(normalizeCrashPayload({ message: "boom", stack: "stack", path: "/studio" })).toEqual({
      message: "boom",
      stack: "stack",
      path: "/studio",
      at: expect.any(Number),
    });
    expect(normalizeCrashPayload({ message: "x", stack: "\0" })).toBeNull();
  });
});
