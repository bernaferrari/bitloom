import { createSignal, onMount } from "solid-js";
import { clearAnalytics, summarize, type AnalyticsSummary } from "../lib/analytics";
import { loadAchievements } from "../lib/achievements";
import { configuredLocale, type LocaleId } from "../lib/i18n";
import { loadMissionProgress } from "../lib/missions";
import { formatPlaytime, loadPlaytime } from "../lib/playtime";
import { loadCrashes } from "../lib/telemetry";
import { AnalyticsDashboard } from "./AnalyticsDashboard";
import "./SecondaryRoutes.css";

export function AnalyticsPage() {
  const [locale] = createSignal<LocaleId>(configuredLocale());
  const [summary, setSummary] = createSignal<AnalyticsSummary>(summarize());
  const [playtime, setPlaytime] = createSignal(formatPlaytime(loadPlaytime().totalMs));
  const [missions, setMissions] = createSignal(0);
  const [achievements, setAchievements] = createSignal(0);
  const [crashes, setCrashes] = createSignal(loadCrashes());

  function refresh() {
    setSummary(summarize());
    setPlaytime(formatPlaytime(loadPlaytime().totalMs));
    setMissions(loadMissionProgress().completed?.length ?? 0);
    setAchievements(loadAchievements().unlocked?.length ?? 0);
    setCrashes(loadCrashes());
  }

  onMount(refresh);

  return (
    <main
      class="cs-scroll cs-secondary-route"
      data-analytics-page
      aria-labelledby="analytics-page-title"
    >
      <AnalyticsDashboard
        locale={locale()}
        summary={summary()}
        playtime={playtime()}
        missions={missions()}
        achievements={achievements()}
        crashes={crashes()}
        onRefresh={refresh}
        onClear={() => {
          clearAnalytics();
          refresh();
        }}
      />
    </main>
  );
}
