import { afterEach, describe, expect, it, vi } from "vitest";
import { createRoot } from "solid-js";
import {
  createStudioAchievementActions,
  installStudioAchievementListener,
} from "./studioAchievementActions";
import { loadAchievements, type AchievementState } from "../lib/achievements";
import { loadUnlocks } from "../lib/unlocks";

const windowRef = globalThis.window;

afterEach(() => {
  (globalThis as { window?: unknown }).window = windowRef;
});

function makePorts() {
  return {
    locale: () => "en" as const,
    achievements: vi.fn(() => loadAchievements()),
    setAchievements: vi.fn(),
    setAchToast: vi.fn(),
    unlockProg: vi.fn(() => loadUnlocks()),
    setUnlockProg: vi.fn(),
    setStatus: vi.fn(),
  };
}

describe("createStudioAchievementActions", () => {
  it("grants a fresh achievement: state, toast, and status", () => {
    const ports = makePorts();
    const actions = createStudioAchievementActions(ports as never);
    actions.grantAchievement("first_light");
    expect(ports.setAchievements).toHaveBeenCalledOnce();
    expect(ports.setAchToast).toHaveBeenCalledWith(
      expect.objectContaining({ id: "first_light", title: "First light" }),
    );
    expect(ports.setStatus).toHaveBeenCalledWith(expect.stringContaining("First light"));
  });

  it("ignores already-unlocked achievements", () => {
    const ports = makePorts();
    const unlocked: AchievementState = {
      unlocked: ["first_light"],
      at: { first_light: "2026-01-01T00:00:00.000Z" },
    };
    ports.achievements = () => unlocked;
    const actions = createStudioAchievementActions(ports as never);
    actions.grantAchievement("first_light");
    expect(ports.setAchievements).not.toHaveBeenCalled();
    expect(ports.setAchToast).not.toHaveBeenCalled();
  });

  it("crystallizes an unlock and reports its title", () => {
    const ports = makePorts();
    const actions = createStudioAchievementActions(ports as never);
    actions.crystallizeUnlock("palette-basics");
    expect(ports.setUnlockProg).toHaveBeenCalledOnce();
    expect(ports.setStatus).toHaveBeenCalledWith(expect.stringContaining("Basics"));
  });
});

describe("installStudioAchievementListener", () => {
  it("rehydrates stored achievements and toasts on cs:achievement", async () => {
    const listeners = new Map<string, (ev: unknown) => void>();
    (globalThis as { window?: unknown }).window = {
      addEventListener: (name: string, fn: (ev: unknown) => void) => listeners.set(name, fn),
      removeEventListener: (name: string) => listeners.delete(name),
    };
    const ports = makePorts();
    const dispose = createRoot((d) => {
      installStudioAchievementListener(ports as never, loadAchievements);
      return d;
    });
    await Promise.resolve();
    await Promise.resolve();
    listeners.get("cs:achievement")?.({ detail: { id: "first_light" } });
    expect(ports.setAchievements).toHaveBeenCalledWith(loadAchievements());
    expect(ports.setAchToast).toHaveBeenCalledWith(
      expect.objectContaining({ id: "first_light" }),
    );
    listeners.get("cs:achievement")?.({ detail: {} });
    expect(ports.setAchToast).toHaveBeenCalledTimes(1);
    dispose();
  });
});
