import { useEffect } from "react";
import { editor } from "../state/editor";
import { useStore } from "../state/store";

/** Play time: counted only while the game is open, visible and past the title screen. */

const PLAY_KEY = "forge:playtime";
export const playSeconds = () => Number(localStorage.getItem(PLAY_KEY) ?? 0) || 0;

export function usePlayClock() {
  const screen = useStore(editor, (s) => s.screen);
  useEffect(() => {
    if (screen === "home") return;
    const iv = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      try {
        localStorage.setItem(PLAY_KEY, String(playSeconds() + 15));
      } catch {
        /* ignore */
      }
    }, 15000);
    return () => clearInterval(iv);
  }, [screen]);
}

