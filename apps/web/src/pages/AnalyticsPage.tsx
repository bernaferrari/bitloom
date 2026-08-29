import { t, configuredLocale, type LocaleId } from "../lib/i18n";
import { For, Show, createSignal, onMount } from "solid-js";
import { A } from "@solidjs/router";
import { Badge, Button, SectionLabel } from "@signal-foundry/ui";
import { clearAnalytics, summarize, type AnalyticsSummary } from "../lib/analytics";
import { loadCrashes } from "../lib/telemetry";
import { formatPlaytime, loadPlaytime } from "../lib/playtime";
import { loadAchievements } from "../lib/achievements";
import { loadMissionProgress } from "../lib/missions";

function CrashLogPanel(props: { locale: LocaleId }) {
  const [rows, setRows] = createSignal(loadCrashes());
  onMount(() => setRows(loadCrashes()));
  return (
    <section class="mt-8 rounded-xl border border-border/70 bg-card/40 p-3" data-crash-log>
      <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
        {t("analytics.crashes", props.locale)}
      </div>
      <p class="mt-1 text-[12px] text-muted-foreground">{t("analytics.crashHint", props.locale)}</p>
      <p class="mt-1 text-[12px] leading-snug text-muted-foreground" data-crash-log-tip>
        {t("analytics.crashLogTip", props.locale)}
      </p>
      <A href="/#support" class="cs-btn cs-btn--xs mt-1.5 inline-flex" data-crash-log-support-faq>
        {t("analytics.crashSupport", props.locale)}
      </A>

      <Show
        when={rows().length > 0}
        fallback={
          <div class="mt-2 text-[12px] text-muted-foreground">
            {t("analytics.noCrashes", props.locale)}
          </div>
        }
      >
        <ul class="mt-2 max-h-40 space-y-1 overflow-auto font-mono text-[12px]">
          <For each={rows()}>
            {(c) => (
              <li class="rounded bg-black/20 px-2 py-1">
                {new Date(c.at).toISOString()} · {c.message}
              </li>
            )}
          </For>
        </ul>
      </Show>
    </section>
  );
}

export function AnalyticsPage() {
  const [localeId] = createSignal<LocaleId>(configuredLocale());
  const [summary, setSummary] = createSignal<AnalyticsSummary | null>(null);
  const [playMs, setPlayMs] = createSignal(loadPlaytime().totalMs);
  const [clears, setClears] = createSignal(0);
  const [achN, setAchN] = createSignal(0);

  function refresh() {
    setSummary(summarize());
    setPlayMs(loadPlaytime().totalMs);
    setClears(loadMissionProgress().completed?.length ?? 0);
    setAchN(loadAchievements().unlocked?.length ?? 0);
  }

  onMount(refresh);

  return (
    <main
      class="cs-scroll h-full overflow-auto"
      data-analytics-page
      aria-labelledby="analytics-page-title"
    >
      <div class="mx-auto w-full max-w-4xl px-6 py-10">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <SectionLabel>{t("analytics.studioLabel", localeId())}</SectionLabel>
            <h1 id="analytics-page-title" class="mt-1 text-2xl font-650 tracking-normal">
              {t("analytics.heading", localeId())}
            </h1>
            <p class="mt-1 text-sm text-muted-foreground">{t("analytics.sub", localeId())}</p>
            <p
              class="mt-2 max-w-xl text-[12px] leading-snug text-muted-foreground"
              data-analytics-tip
            >
              {t("analytics.tip", localeId())}
            </p>
            <A
              href="/#support"
              class="cs-btn cs-btn--xs mt-1.5 inline-flex"
              data-analytics-support-faq
            >
              {t("analytics.supportFaq", localeId())}
            </A>
          </div>
          <div class="flex gap-2">
            <A href="/#support">
              <Button variant="ghost" size="sm">
                {t("analytics.home", localeId())}
              </Button>
            </A>
            <Button
              variant="soft"
              size="sm"
              data-analytics-clear
              onClick={() => {
                clearAnalytics();
                refresh();
              }}
            >
              {t("analytics.clear", localeId())}
            </Button>
            <Button variant="ghost" size="sm" data-analytics-refresh onClick={refresh}>
              {t("analytics.refresh", localeId())}
            </Button>
          </div>
        </div>

        <div class="mt-6 flex flex-wrap gap-2" data-analytics-kpis>
          <Badge>
            {t("analytics.studioTime", localeId())} {formatPlaytime(playMs())}
          </Badge>
          <Badge>
            {t("analytics.missionsCleared", localeId())} {clears()}
          </Badge>
          <Badge>
            {t("analytics.achievements", localeId())} {achN()}
          </Badge>
        </div>

        <Show
          when={summary()}
          keyed
          fallback={
            <p class="mt-8 text-sm text-muted-foreground" data-analytics-empty>
              {t("analytics.empty", localeId())}
            </p>
          }
        >
          {(s) => (
            <Show
              when={s.total > 0}
              fallback={
                <p class="mt-8 text-sm text-muted-foreground" data-analytics-empty>
                  {t("analytics.empty", localeId())}
                </p>
              }
            >
              <div class="mt-6 flex flex-wrap gap-2">
                <Badge data-analytics-total>events {s.total}</Badge>
                <Badge>last 7d {s.last7d}</Badge>
                <Badge>sim runs {s.simRuns}</Badge>
                <Badge>places {s.places}</Badge>
                <Badge>wires {s.wires}</Badge>
                <Badge>exports {s.exports}</Badge>
              </div>
              <div class="mt-6 grid gap-4 md:grid-cols-2">
                <section class="rounded-xl border border-border bg-card p-3" data-analytics-places>
                  <SectionLabel>{t("analytics.placed", localeId())}</SectionLabel>
                  <ul class="mt-2 space-y-1">
                    <For
                      each={s.topComponents}
                      fallback={
                        <li class="text-[12px] text-muted-foreground">
                          {t("analytics.placeHint", localeId())}
                        </li>
                      }
                    >
                      {(row) => (
                        <li class="flex items-center justify-between rounded-md px-1 py-1 font-mono text-[12px]">
                          <span>{row.typeId.replace(/^C-/, "")}</span>
                          <span class="tabular-nums text-muted-foreground">{row.count}</span>
                        </li>
                      )}
                    </For>
                  </ul>
                </section>
                <section class="rounded-xl border border-border bg-card p-3" data-analytics-sim>
                  <SectionLabel>{t("analytics.sim", localeId())}</SectionLabel>
                  <ul class="mt-2 space-y-1 text-[12px]">
                    <li class="flex justify-between px-1 py-1">
                      <span>{t("analytics.runs", localeId())}</span>
                      <span class="font-mono tabular-nums text-muted-foreground">{s.simRuns}</span>
                    </li>
                    <li class="flex justify-between px-1 py-1">
                      <span>{t("analytics.avgDeltas", localeId())}</span>
                      <span class="font-mono tabular-nums text-muted-foreground">
                        {s.avgDeltas}
                      </span>
                    </li>
                    <li class="flex justify-between px-1 py-1">
                      <span>{t("analytics.comments", localeId())}</span>
                      <span class="font-mono tabular-nums text-muted-foreground">{s.comments}</span>
                    </li>
                  </ul>
                </section>
                <section
                  class="rounded-xl border border-border bg-card p-3 md:col-span-2"
                  data-analytics-recent
                >
                  <SectionLabel>{t("analytics.activity", localeId())}</SectionLabel>
                  <ul class="mt-2 max-h-64 space-y-1 overflow-auto">
                    <For
                      each={s.recent}
                      fallback={
                        <li class="text-[12px] text-muted-foreground">
                          {t("analytics.noActivity", localeId())}
                        </li>
                      }
                    >
                      {(ev) => (
                        <li class="rounded-md border border-border/70 px-2 py-1.5 font-mono text-[12px] text-muted-foreground">
                          <span class="text-foreground">{ev.type}</span>
                          <span class="mx-1.5 text-border">·</span>
                          {new Date(ev.t).toLocaleString()}
                        </li>
                      )}
                    </For>
                  </ul>
                </section>
              </div>
            </Show>
          )}
        </Show>

        <CrashLogPanel locale={localeId()} />
      </div>
    </main>
  );
}
