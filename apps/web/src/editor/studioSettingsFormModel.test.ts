import { describe, expect, it, vi } from "vitest";
import {
  boolAttr,
  preferenceChange,
  preferenceChecked,
} from "./studioSettingsFormModel";
import type { StudioSettingsPanelProps } from "./studioSettingsModel";

function stubProps(overrides: Partial<StudioSettingsPanelProps> = {}): StudioSettingsPanelProps {
  return {
    open: true,
    locale: "en",
    getBackupProject: () => ({}) as never,
    desktopInfo: null,
    playMs: 0,
    supportOpen: false,
    unlockedAchievements: [],
    cleanMode: true,
    performanceMode: false,
    stayOnClear: true,
    reduceMotion: false,
    muted: true,
    deckMode: false,
    uiScale: "100",
    onClose: vi.fn(),
    onSupportOpenChange: vi.fn(),
    onOpenSupport: vi.fn(),
    onCleanModeChange: vi.fn(),
    onPerformanceModeChange: vi.fn(),
    onStayOnClearChange: vi.fn(),
    onReduceMotionChange: vi.fn(),
    onMutedChange: vi.fn(),
    onDeckModeChange: vi.fn(),
    onUiScaleChange: vi.fn(),
    onLocaleChange: vi.fn(),
    onStatus: vi.fn(),
    onExportStudyData: vi.fn(),
    onResetCertification: vi.fn(),
    onResetProgress: vi.fn(),
    onResetProgressAndPrefs: vi.fn(),
    onResetAll: vi.fn(),
    ...overrides,
  };
}

describe("studio settings form leftovers", () => {
  it("maps preference ports to checked state and change handlers", () => {
    const props = stubProps();
    expect(preferenceChecked(props, "cleanMode")).toBe(true);
    expect(preferenceChecked(props, "performanceMode")).toBe(false);
    expect(preferenceChecked(props, "stayOnClear")).toBe(true);
    expect(preferenceChecked(props, "reduceMotion")).toBe(false);
    expect(preferenceChecked(props, "muted")).toBe(true);
    expect(preferenceChecked(props, "deckMode")).toBe(false);
    expect(preferenceChange(props, "cleanMode")).toBe(props.onCleanModeChange);
    expect(preferenceChange(props, "deckMode")).toBe(props.onDeckModeChange);
    expect(boolAttr("data-goal")).toEqual({ "data-goal": "" });
    expect(boolAttr(undefined)).toEqual({});
  });
});
