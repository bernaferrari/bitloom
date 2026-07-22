import { themeResolved, setThemePreference } from "../lib/theme";
import { t, configuredLocale } from "../lib/i18n";

export function ThemeToggle(props: { compact?: boolean }) {
  const label = () => t("chrome.theme", configuredLocale());
  return (
    <button
      type="button"
      data-theme-toggle
      class={props.compact ? "cs-btn cs-btn--ghost cs-btn--sm" : "cs-btn cs-btn--ghost"}
      onClick={() => setThemePreference(themeResolved() === "dark" ? "light" : "dark")}
      aria-label={t("chrome.toggleTheme", configuredLocale())}
      title={t("chrome.toggleTheme", configuredLocale())}
    >
      {label()}
    </button>
  );
}
