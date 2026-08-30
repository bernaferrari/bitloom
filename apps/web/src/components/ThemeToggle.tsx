import { themeResolved, setThemePreference } from "../lib/theme";
import { uiText as t, configuredLocale } from "../lib/i18n";
import LucideSunMoon from "lucide-solid/icons/sun-moon";

export function ThemeToggle(props: { compact?: boolean }) {
  const label = () => t("chrome.theme", configuredLocale());
  return (
    <button
      type="button"
      data-theme-toggle
      class={props.compact ? "cs-rail-btn size-8 shrink-0" : "cs-btn cs-btn--ghost"}
      onClick={() => setThemePreference(themeResolved() === "dark" ? "light" : "dark")}
      aria-label={t("chrome.toggleTheme", configuredLocale())}
      title={t("chrome.toggleTheme", configuredLocale())}
    >
      {props.compact ? <LucideSunMoon size={16} strokeWidth={1.8} aria-hidden="true" /> : label()}
    </button>
  );
}
