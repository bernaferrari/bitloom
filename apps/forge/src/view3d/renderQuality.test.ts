import { describe, expect, it } from "vitest";
import { usesSoftwareGraphics } from "./renderQuality";

describe("graphics capability fallback", () => {
  it.each(["ANGLE (Google, Vulkan SwiftShader Device (Subzero))", "llvmpipe (LLVM 18)", "Software Rasterizer"])("recognizes %s", (name) => expect(usesSoftwareGraphics(name)).toBe(true));
  it.each(["ANGLE (Apple, Apple M4, Metal)", "NVIDIA GeForce RTX", "Intel Iris Xe", ""])("keeps normal hardware quality for %s", (name) => expect(usesSoftwareGraphics(name)).toBe(false));
});
