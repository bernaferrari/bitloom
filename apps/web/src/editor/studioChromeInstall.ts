import { createEffect, createSignal, onCleanup, type Accessor, type Setter } from "solid-js";
import { defaultDeckMode, applyDeckMode } from "../lib/deckDetect";
import { applyReduceMotion, readReduceMotion } from "../lib/reduceMotion";
import { applyUiScale, readUiScale, type UiScaleId } from "../lib/uiScale";
import { defaultMuteSimSound } from "../lib/muteDefault";
import { flushPlaySession, loadPlaytime, startPlaySession } from "../lib/playtime";
import type { Blueprint } from "../lib/blueprints";
import type { PointerGesture } from "./gestures/state";
import type { ConnectionVerdict } from "./wiring/connection";
import type { Point } from "@signal-foundry/core";
import { installStudioWindowListeners } from "./studioWindowKeys";

export type StudioLastFailTrace = {
  row: number;
  inn: Record<string, string>;
  outs: string[];
  missionId: string;
};

export type StudioDesktopInfo = {
  version?: string;
  platform?: string;
  name?: string;
  userData?: string;
};

/** Pure: parse a persisted last-fail trace (null when corrupt — mirrors the App try/catch). */
export function parseLastFailTrace(raw: string): StudioLastFailTrace | null {
  try {
    return JSON.parse(raw) as StudioLastFailTrace;
  } catch {
    return null;
  }
}

/** Pure: persisted tour step — verbatim `Number(raw || "0")` (0 when absent). */
export function tourStepFromStorage(raw: string | null): number {
  return Number(raw || "0");
}

export type StudioChromeInstallPorts = Readonly<{
  projectId: string;
  setLastFailTrace: (next: StudioLastFailTrace | null) => void;
  settingsOpen: () => boolean;
  setSettingsOpen: (v: boolean) => void;
  perfMode: () => boolean;
  stayOnClear: () => boolean;
  moreOpen: () => boolean;
  paused: () => boolean;
  setGamepadConnected: (v: boolean) => void;
  setMoreOpen: (v: boolean) => void;
  setPaused: (v: boolean) => void;
  setSettingsSupportOpen: (v: boolean) => void;
  setWireDraft: (next: Point[] | null) => void;
  setWirePreviewPts: (next: Point[] | null) => void;
  setWireConnectionPreview: (next: ConnectionVerdict | null) => void;
  setMagnet: (next: Point | null) => void;
  setWireActive: (v: boolean) => void;
  setBlueprintStamp: (next: Blueprint | null) => void;
  setDrag: (next: PointerGesture | null) => void;
  setSelectedIds: (ids: string[]) => void;
  setSelectedWireIds: (ids: string[]) => void;
  setSelectedGroupId: (id: string | null) => void;
  setTool: (tool: string) => void;
}>;

export interface StudioChromeInstall {
  controllerTip: Accessor<boolean>;
  setControllerTip: Setter<boolean>;
  keyboardTip: Accessor<boolean>;
  setKeyboardTip: Setter<boolean>;
  playMs: Accessor<number>;
  setPlayMs: Setter<number>;
  tourStep: Accessor<number>;
  setTourStep: Setter<number>;
  desktopInfo: Accessor<StudioDesktopInfo | null>;
  setDesktopInfo: Setter<StudioDesktopInfo | null>;
  uiScale: Accessor<UiScaleId>;
  setUiScale: Setter<UiScaleId>;
  quitConfirm: Accessor<boolean>;
  setQuitConfirm: Setter<boolean>;
  deckMode: Accessor<boolean>;
  setDeckMode: Setter<boolean>;
  forceReduceMotion: Accessor<boolean>;
  setForceReduceMotion: Setter<boolean>;
  muteSimSound: Accessor<boolean>;
  setMuteSimSound: Setter<boolean>;
}

/**
 * Shell chrome + preferences install (verbatim move of the App blocks):
 * tips / playtime / tour / desktop info, last-fail hydration, perf persistence,
 * window listeners, and the uiScale / quit / deck / reduce-motion / mute prefs.
 */
export function createStudioChromeInstall(p: StudioChromeInstallPorts): StudioChromeInstall {
  createEffect(() => {
    const parsed = parseLastFailTrace(sessionStorage.getItem(`cs:lastFail:${p.projectId}`) ?? "");
    if (parsed) p.setLastFailTrace(parsed);
  });
  const [controllerTip, setControllerTip] = createSignal(
    typeof localStorage !== "undefined" && localStorage.getItem("circuit-studio.padTip") !== "1",
  );
  const [keyboardTip, setKeyboardTip] = createSignal(
    typeof localStorage !== "undefined" && localStorage.getItem("circuit-studio.keyTip") !== "1",
  );
  const [playMs, setPlayMs] = createSignal(loadPlaytime().totalMs);
  createEffect(() => {
    if (typeof window === "undefined") return;
    let st = startPlaySession(loadPlaytime());
    setPlayMs(st.totalMs);
    const tick = () => {
      st = flushPlaySession(st);
      setPlayMs(st.totalMs);
    };
    const id = window.setInterval(tick, 30000);
    window.addEventListener("beforeunload", tick);
    onCleanup(() => {
      window.clearInterval(id);
      window.removeEventListener("beforeunload", tick);
      tick();
    });
  });
  const [tourStep, setTourStep] = createSignal(
    tourStepFromStorage(
      typeof localStorage !== "undefined" ? localStorage.getItem("circuit-studio.tour.v1") : null,
    ),
  );
  const [desktopInfo, setDesktopInfo] = createSignal<StudioDesktopInfo | null>(null);
  createEffect(() => {
    if (!p.settingsOpen()) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        p.setSettingsOpen(false);
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("keydown", onEsc, true);
    onCleanup(() => window.removeEventListener("keydown", onEsc, true));
    try {
      // Desktop bridge is attached by the Electron host; absent in plain web builds.
      const host = window as unknown as {
        circuitStudioDesktop?: { getInfo?: () => Promise<Record<string, string>> };
      };
      const bridge = host.circuitStudioDesktop;
      void bridge
        ?.getInfo?.()
        .then((info) => setDesktopInfo(info))
        .catch(() => setDesktopInfo(null));
    } catch {
      setDesktopInfo(null);
    }
  });

  createEffect(() => {
    /* save perf */
    try {
      localStorage.setItem("circuit-studio.perf", p.perfMode() ? "1" : "0");
      localStorage.setItem("circuit-studio.stayOnClear", p.stayOnClear() ? "1" : "0");
    } catch {
      /* ignore */
    }
  });

  createEffect(() => {
    onCleanup(
      installStudioWindowListeners({
        setGamepadConnected: p.setGamepadConnected,
        settingsOpen: p.settingsOpen,
        moreOpen: p.moreOpen,
        paused: p.paused,
        setSettingsOpen: p.setSettingsOpen,
        setMoreOpen: p.setMoreOpen,
        setPaused: p.setPaused,
        setQuitConfirm,
        onPause: () => {
          p.setWireDraft(null);
          p.setWirePreviewPts(null);
          p.setWireConnectionPreview(null);
          p.setMagnet(null);
          p.setWireActive(false);
          p.setBlueprintStamp(null);
          p.setDrag(null);
          p.setSelectedIds([]);
          p.setSelectedWireIds([]);
          p.setSelectedGroupId(null);
          p.setTool("select");
          p.setPaused(true);
        },
        onHelp: () => {
          p.setSettingsSupportOpen(true);
          p.setSettingsOpen(true);
          setKeyboardTip(false);
          try {
            localStorage.setItem("circuit-studio.keyTip", "1");
          } catch {
            /* */
          }
        },
      }),
    );
  });
  const [uiScale, setUiScale] = createSignal(
    (() => {
      let deck = false;
      try {
        deck = defaultDeckMode();
      } catch {
        /* */
      }
      const v = readUiScale(undefined, deck);
      applyUiScale(v);
      return v;
    })(),
  );
  createEffect(() => applyUiScale(uiScale()));
  const [quitConfirm, setQuitConfirm] = createSignal(false);
  const [deckMode, setDeckMode] = createSignal(
    (() => {
      const v = defaultDeckMode();
      applyDeckMode(v);
      return v;
    })(),
  );
  createEffect(() => applyDeckMode(deckMode()));
  const [forceReduceMotion, setForceReduceMotion] = createSignal(
    (() => {
      const v = readReduceMotion();
      applyReduceMotion(v);
      return v;
    })(),
  );
  createEffect(() => applyReduceMotion(forceReduceMotion()));
  const [muteSimSound, setMuteSimSound] = createSignal(defaultMuteSimSound());
  return {
    controllerTip,
    setControllerTip,
    keyboardTip,
    setKeyboardTip,
    playMs,
    setPlayMs,
    tourStep,
    setTourStep,
    desktopInfo,
    setDesktopInfo,
    uiScale,
    setUiScale,
    quitConfirm,
    setQuitConfirm,
    deckMode,
    setDeckMode,
    forceReduceMotion,
    setForceReduceMotion,
    muteSimSound,
    setMuteSimSound,
  };
}
