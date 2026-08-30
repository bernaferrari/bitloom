import { uiText as t, configuredLocale, type LocaleId } from "./i18n";

/**
 * Steam storefront honesty — never deep-link a missing AppID to the generic store.
 * Set VITE_STEAM_APP_ID (or localStorage circuit-studio.steamAppId) when the depot is live.
 */

const LS_KEY = "circuit-studio.steamAppId";

export function configuredSteamAppId(): number {
  try {
    const env = String(
      (import.meta as ImportMeta & { env?: Record<string, string> }).env?.VITE_STEAM_APP_ID ?? "",
    ).trim();
    if (env && /^\d+$/.test(env) && env !== "0") return Number(env);
  } catch {
    /* non-vite */
  }
  try {
    const ls = localStorage.getItem(LS_KEY)?.trim();
    if (ls && /^\d+$/.test(ls) && ls !== "0") return Number(ls);
  } catch {
    /* ssr / private */
  }
  return 0;
}

export function steamStoreReady(appId: number = configuredSteamAppId()): boolean {
  return Number.isFinite(appId) && appId > 0;
}

/** Steam store app URL, or null when AppID is not configured. */
export function steamStoreUrl(appId: number = configuredSteamAppId()): string | null {
  if (!steamStoreReady(appId)) return null;
  return `https://store.steampowered.com/app/${appId}/`;
}

export function steamWishlistHref(appId: number = configuredSteamAppId()): string | null {
  return steamStoreUrl(appId);
}

export type SteamCta = {
  ready: boolean;
  appId: number;
  href: string | null;
  label: string;
  blurb: string;
};

export function steamHomeCta(appId?: number, locale: LocaleId = configuredLocale()): SteamCta {
  const id = appId != null && appId > 0 ? appId : configuredSteamAppId();
  if (steamStoreReady(id)) {
    return {
      ready: true,
      appId: id,
      href: steamStoreUrl(id),
      label: t("home.steamWishlist", locale),
      blurb: t("home.steamLiveBlurb", locale),
    };
  }
  return {
    ready: false,
    appId: 0,
    href: null,
    label: t("home.steamSoon", locale),
    blurb: t("home.steamPending", locale),
  };
}
