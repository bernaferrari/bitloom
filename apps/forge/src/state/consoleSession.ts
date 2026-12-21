import { editor } from "./editor";
import type { Locale } from "../i18n";

export const machineTitle: Record<Locale, string> = {
  en: "My console",
  pt: "Meu console",
  fr: "Ma console",
  hi: "मेरा कंसोल",
  "zh-CN": "我的游戏机",
  "zh-TW": "我的遊戲機",
};
export const openMachine = () =>
  editor.set({ screen: "machine", machineMode: undefined, placing: null });
export function enterMachineRepair() {
  editor.set({ screen: "repair", repairRun: undefined, machineMode: "repair" });
}

const key = "logigood:machine:v1";
export interface ConsoleSave {
  fixed: boolean;
  wins: number[];
  last: string;
  powered: boolean;
}
let fallback: ConsoleSave = { fixed: false, wins: [], last: "", powered: true };
export function readConsole(): ConsoleSave {
  try {
    const s = JSON.parse(localStorage.getItem(key) ?? "null");
    if (s && typeof s === "object")
      return {
        fixed: s.fixed === true,
        wins: Array.isArray(s.wins)
          ? s.wins.filter((i: unknown) => Number.isInteger(i) && Number(i) > 0 && Number(i) <= 8)
          : [],
        last: typeof s.last === "string" ? s.last : "",
        powered: s.powered !== false,
      };
  } catch {
    /* Private browsing can disable storage. */
  }
  return fallback;
}
export function updateConsole(patch: Partial<ConsoleSave>) {
  fallback = { ...readConsole(), ...patch };
  try {
    localStorage.setItem(key, JSON.stringify(fallback));
  } catch {
    /* Keep this session playable. */
  }
  return fallback;
}
