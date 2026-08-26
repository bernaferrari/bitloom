/** Honesty blockers for a public Steam depot. Scripts must not claim these are done. */
export const STEAM_PACK_BLOCKERS = {
  steamPipe: "SteamPipe",
  signing: "Signing",
  notarization: "notarization",
  appId: "AppID",
  playtest: "playtest",
} as const;
