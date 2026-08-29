import { loadFirstRun, markWelcomeSeen, loadCrashes, type CrashNote } from "../lib/telemetry";
import { missionTrackOf } from "../lib/missionTrack";
import { weeklySyllabusPlan } from "../lib/syllabusHours";
import {
  CURRICULUM_STAGES,
  spineProgressLine,
  currentStage,
  remainingRequiredInCurrentStage,
  capsuleTitle,
  stageProgressSummary,
  labBeatProgress,
  labBeatHint,
  labPathBeatChunks,
  labBeatForCapsule,
} from "../lib/curriculumStages";
import { stageCopy } from "../lib/stageCopy";
import { loadMissionProgress } from "../lib/missions";
import { formatPlaytime, flushPlaySession, loadPlaytime, startPlaySession } from "../lib/playtime";
import {
  delayedReadyOrDebug,
  delayedStatus,
  formatDelayedCountdown,
  delayedStatusSuffix,
  msUntilDelayed,
  pathDelayedReady,
  markPathDelayedComplete,
} from "../lib/delayedRetrieval";
import { examPassed } from "../lib/examGate";
import { createMemo, createSignal, For, Show, onMount, onCleanup } from "solid-js";
import { steamHomeCta } from "../lib/steamStore";
import { t, setLocale, configuredLocale, availableLocales, type LocaleId } from "../lib/i18n";
import { supportFaqItems, gate2TransferCatalog } from "../lib/supportFaq";
import { useNavigate } from "@solidjs/router";
import { Button, StatePanel } from "@signal-foundry/ui";
import { createAndSaveProject, listProjects, saveProject } from "../lib/projectStore";
import { track } from "../lib/analytics";
import type { StarterSpec } from "../lib/starters";
import {
  pathChallengeScore,
  setCampaignDifficulty,
  ARCHITECTURE_PATHS,
  PATH_DIFFICULTIES,
  type PathDifficulty,
  certificationComplete,
  certificationProgress,
  chooseArchitecturePath,
  loadCampaign,
} from "../lib/campaignPaths";
import { pathCopy, difficultyCopy } from "../lib/pathCopy";
import { loadMastery, readinessPercent } from "../lib/mastery";
import { SCALE_LADDER, scaleProgressLabel } from "../lib/scaleLadder";
import { scaleRungCopy, scaleMaturityCopy, scaleProgressLabelCopy } from "../lib/scaleCopy";
import { STARTERS } from "../lib/starters";
import { livingLabForMission } from "../lib/domainLivingLabs";
import { seedForMissionId } from "../lib/missionSeed";
import { distinctMasteryProgress, homeSpecialtyLabs, nextDistinctLab } from "../lib/distinctLabs";
import { applyLocalBackup, downloadLocalBackup, parseBackupJson } from "../lib/localBackup";
import {
  resetLocalProgress,
  SOFTLOCK_STRANGER_TIP,
  SOFTLOCK_STRANGER_LAW,
} from "../lib/softlockRecovery";

function weekCopy(
  w: { week: number; title: string; focus: string; hours: number },
  locale: LocaleId,
) {
  const titleKey = (
    {
      1: "syllabus.week1Title",
      2: "syllabus.week2Title",
      3: "syllabus.week3Title",
      4: "syllabus.week4Title",
    } as Record<number, string>
  )[w.week];
  const focusKey = (
    {
      1: "syllabus.week1Focus",
      2: "syllabus.week2Focus",
      3: "syllabus.week3Focus",
      4: "syllabus.week4Focus",
    } as Record<number, string>
  )[w.week];
  return {
    title: titleKey ? t(titleKey as never, locale) : w.title,
    focus: focusKey ? t(focusKey as never, locale) : w.focus,
    weekLabel: t("syllabus.weekLabel", locale).replace("{n}", String(w.week)),
    hoursLabel: t("syllabus.hoursUnit", locale).replace("{h}", String(w.hours)),
  };
}

export function HomePage() {
  /** Mission ∪ campaign clears — home spine must match studio. */
  function mergedHomeCompleted(): string[] {
    try {
      const prog = loadMissionProgress();
      const camp = loadCampaign();
      return Array.from(
        new Set([
          ...(Array.isArray(prog.completed) ? prog.completed.map(String) : []),
          ...(Array.isArray(camp.completed) ? camp.completed.map(String) : []),
        ]),
      );
    } catch {
      return [];
    }
  }

  const localeId = () => configuredLocale() as LocaleId;
  const [playMs, setPlayMs] = createSignal(loadPlaytime().totalMs);
  onMount(() => {
    // Exam weak-domain rebuild → open Living Device lab project
    try {
      const sp = new URLSearchParams(window.location.search);
      const rebuild = sp.get("rebuildMission")?.trim();
      if (rebuild && rebuild.startsWith("sf.")) {
        const lab = livingLabForMission(rebuild);
        const catalogSeed = lab?.seed;
        const seed = seedForMissionId(rebuild, catalogSeed) ?? catalogSeed ?? "blank";
        const title = t("home.rebuildLabProject", localeId()).replace(
          "{lab}",
          lab?.title ?? rebuild,
        );
        // Clear query so refresh doesn't spawn another project
        const url = new URL(window.location.href);
        url.searchParams.delete("rebuildMission");
        window.history.replaceState({}, "", url.pathname + url.search + url.hash);
        queueMicrotask(() => {
          openLab(title, seed as Parameters<typeof openLab>[1], rebuild);
        });
      }
    } catch {
      /* private / SSR */
    }

    let st = startPlaySession(loadPlaytime());
    const tick = window.setInterval(() => {
      st = flushPlaySession(st);
      setPlayMs(st.totalMs);
    }, 15000);
    onCleanup(() => {
      window.clearInterval(tick);
      flushPlaySession(st);
    });
  });
  const [homeOffline, setHomeOffline] = createSignal(
    typeof navigator !== "undefined" && !navigator.onLine,
  );
  onMount(() => {
    const up = () => setHomeOffline(false);
    const down = () => setHomeOffline(true);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    onCleanup(() => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    });
  });

  const first = loadFirstRun();
  const [welcomeOpen, setWelcomeOpen] = createSignal(!first.seenWelcome);
  function dismissWelcome() {
    markWelcomeSeen();
    setWelcomeOpen(false);
  }
  const [crashNote, setCrashNote] = createSignal<CrashNote | null>(null);
  onMount(() => {
    try {
      const crashes = loadCrashes();
      if (crashes.length && !sessionStorage.getItem("circuit-studio.crashBanner.v1")) {
        setCrashNote(crashes[0]!);
      }
    } catch {
      /* */
    }
  });
  function dismissCrashBanner() {
    try {
      sessionStorage.setItem("circuit-studio.crashBanner.v1", "1");
    } catch {
      /* */
    }
    setCrashNote(null);
  }

  const navigate = useNavigate();
  const [state, setState] = createSignal<"normal" | "loading" | "error">("normal");
  const [errorMessage, setErrorMessage] = createSignal<string | undefined>();
  const [tick, setTick] = createSignal(0);
  const [pathDifficulty, setPathDifficulty] = createSignal<PathDifficulty>(
    (loadCampaign().difficulty as PathDifficulty | undefined) || "standard",
  );

  const gate1HomeReadiness = createMemo(() => {
    tick();
    return readinessPercent(loadMastery());
  });

  const [homeSupportOpen, setHomeSupportOpen] = createSignal(false);
  onMount(() => {
    const sync = () => {
      if (typeof location !== "undefined" && location.hash === "#support") {
        setHomeSupportOpen(true);
        queueMicrotask(() => {
          document
            .querySelector<HTMLElement>("[data-home-support]")
            ?.scrollIntoView({ block: "nearest" });
        });
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    onCleanup(() => window.removeEventListener("hashchange", sync));
  });

  const recent = createMemo(() => {
    tick();
    const all = listProjects();
    const seenId = new Set<string>();
    const seenName = new Set<string>();
    const out = [];
    for (const p of all) {
      if (seenId.has(p.id)) continue;
      seenId.add(p.id);
      const key = p.name.trim().toLowerCase();
      if (seenName.has(key)) continue;
      seenName.add(key);
      out.push(p);
      if (out.length >= 4) break;
    }
    return out;
  });

  function refresh() {
    setTick((n) => n + 1);
    try {
      const d = loadCampaign().difficulty;
      if (d) setPathDifficulty(d);
    } catch {
      /* ignore */
    }
  }
  function openLab(name: string, seed: StarterSpec["seed"] | string, missionId?: string) {
    setState("loading");
    setErrorMessage(undefined);
    try {
      const project = createAndSaveProject(name);
      const isFreePlay = (seed === "blank" || seed === "or") && !missionId;
      const durableMissionId =
        missionId ??
        (
          {
            inverter: "sf.blink",
            and: "sf.and",
            "half-add": "sf.half-add",
            "rv32i-core": "sf.rv32i-sum",
            "reg-hold": "sf.reg-hold",
          } as Record<string, string>
        )[seed];
      saveProject({
        ...project,
        metadata: {
          ...project.metadata,
          workspaceMode: isFreePlay ? "freeplay" : "mission",
          ...(durableMissionId ? { missionId: durableMissionId } : {}),
        },
      });
      try {
        sessionStorage.setItem(`cs:seed:${project.id}`, seed);
        if (isFreePlay) {
          sessionStorage.setItem(`cs:freePlay:${project.id}`, "1");
          sessionStorage.removeItem(`cs:mission:${project.id}`);
        } else if (missionId) {
          sessionStorage.removeItem(`cs:freePlay:${project.id}`);
        }
        // Arch panel only when entering a named ISA path lab from path cards
        if (name.toLowerCase().includes("path") && seed !== "inverter") {
          sessionStorage.setItem(`cs:openArch:${project.id}`, "1");
        }
        // Seed → default mission (cert / lab). Explicit missionId wins after.
        if (seed === "inverter") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.blink");
        else if (seed === "and") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.and");
        else if (seed === "half-add")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.half-add");
        else if (seed === "rv32i-core")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.rv32i-sum");
        else if (seed === "reg-hold")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.reg-hold");
        else if (seed === "timing-not")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.timing-delay");
        else if (seed === "mux21") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.mux21");
        else if (seed === "fsm-toggle")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.fsm-toggle");
        else if (seed === "alu-bit")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.alu-bit");
        else if (seed === "rv-decode")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.rv-decode");
        else if (seed === "full-add")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.full-add");
        else if (seed === "cmp-eq") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.cmp-eq");
        else if (seed === "shift-reg")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.shift-reg");
        else if (seed === "rom-lut")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.rom-lut");
        else if (seed === "counter2")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.counter2");
        else if (seed === "seq-10") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.seq-10");
        else if (seed === "traffic")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.traffic");
        else if (seed === "edge-rise")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.edge-rise");
        else if (seed === "cmp-gt") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.cmp-gt");
        else if (seed === "setup-live")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.setup-live");
        else if (seed === "pri-enc")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.pri-enc");
        else if (seed === "sr-nor") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.sr-nor");
        else if (seed === "jk-ff") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.jk-ff");
        else if (seed === "dec24") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.dec24");
        else if (seed === "ring3") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.ring3");
        else if (seed === "add2") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.add2");
        else if (seed === "mem-bit")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.mem-bit");
        else if (seed === "counter4")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.counter4");
        else if (seed === "alu-or") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.alu-or");
        else if (seed === "branch-pc")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.branch-pc");
        else if (seed === "regfile2")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.regfile2");
        else if (seed === "mutex-light")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.mutex-light");
        else if (seed === "uart-shift")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.uart-shift");
        else if (seed === "gray2") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.gray2");
        else if (seed === "pla-sop")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.pla-sop");
        else if (seed === "shift2") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.shift2");
        else if (seed === "alu-w4") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.alu-w4");
        else if (seed === "add-w4") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.add-w4");
        else if (seed === "reg-w4") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.reg-w4");
        else if (seed === "alu-w8") sessionStorage.setItem(`cs:mission:${project.id}`, "sf.alu-w8");
        else if (seed === "rv32i-build")
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.rv32i-build");
        if (missionId) {
          sessionStorage.setItem(`cs:mission:${project.id}`, missionId);
          // Only attach lab-path hint for true post-cert lab steps — never force Stage 1 on cert openers
          const labStages: Record<string, string> = {
            "sf.alu-or": "boolean",
            "sf.kmap2": "boolean",
            "sf.pla-sop": "boolean",
            "sf.shift2": "boolean",
            "sf.counter4": "sequential",
            "sf.gray2": "sequential",
            "sf.setup-hold": "sequential",
            "sf.uart-shift": "sequential",
            "sf.alu-w4": "width",
            "sf.add-w4": "width",
            "sf.reg-w4": "width",
            "sf.alu-w8": "width",
            "sf.datapath1": "structure",
            "sf.branch-pc": "structure",
            "sf.regfile2": "structure",
            "sf.handshake": "structure",
            "sf.rv-decode": "rv32i_build",
            "sf.rv32i-build": "rv32i_build",
            "sf.rv-explain": "rv32i_build",
            "sf.rv32i-sum": "rv32i_build",
            "sf.pipe-hazard": "pipeline",
            "sf.cpi-reflect": "pipeline",
            "sf.path-synth": "pipeline",
          };
          const stageId = labStages[missionId];
          if (stageId) {
            sessionStorage.setItem(
              `cs:labHint:${project.id}`,
              JSON.stringify({ stageId, stepId: missionId, at: Date.now() }),
            );
          } else {
            sessionStorage.removeItem(`cs:labHint:${project.id}`);
          }
        }
      } catch {
        /* ignore */
      }
      track({ type: "project_create", projectId: project.id });
      setState("normal");
      navigate(`/project/${project.id}`);
    } catch (e) {
      setState("error");
      setErrorMessage(e instanceof Error ? e.message : t("home.failedCreate", localeId()));
    }
  }

  onMount(() => {
    const handler = () => openLab(t("home.lightReact", localeId()), "inverter");
    window.addEventListener("cs:new-project", handler);
    const onVis = () => refresh();
    window.addEventListener("focus", onVis);
    onCleanup(() => {
      window.removeEventListener("cs:new-project", handler);
      window.removeEventListener("focus", onVis);
    });
  });

  return (
    <>
      <Show when={welcomeOpen()}>
        <div
          class="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-4"
          data-first-run
          role="dialog"
          aria-modal="true"
          aria-label={t("home.welcomeAria", localeId())}
        >
          <div class="max-w-md rounded-2xl border border-border/80 bg-card p-5 shadow-2xl">
            <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-emerald-300/90">
              {t("home.brand", localeId())}
            </div>
            <h2 class="mt-1 text-lg font-650 tracking-normal">{t("welcome.title", localeId())}</h2>
            <p class="mt-2 text-[13px] leading-relaxed text-muted-foreground">
              {t("welcome.body", localeId())}
            </p>
            <div
              class="mt-3 rounded border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-[12px] leading-snug"
              data-welcome-tip
            >
              <div class="font-650 opacity-90" data-welcome-tip-goal>
                {t("home.welcomeTipGoal", localeId())}
              </div>
              <div class="opacity-85" data-welcome-tip-blurb>
                {t("home.welcomeTipBlurb", localeId())}
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1.5 w-full"
                data-welcome-tip-support-faq
                onClick={() => {
                  try {
                    location.hash = "support";
                    document
                      .querySelector<HTMLElement>("[data-home-support]")
                      ?.scrollIntoView({ block: "nearest" });
                    document
                      .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                      ?.scrollIntoView({ block: "nearest" });
                  } catch {
                    /* */
                  }
                }}
              >
                {t("home.welcomeTipSupport", localeId())}
              </button>
            </div>
            <button
              type="button"
              class="cs-btn mt-4 w-full"
              data-welcome-start-cert
              onClick={() => {
                dismissWelcome();
                openLab(t("home.certificationProject", localeId()), "inverter");
              }}
            >
              {t("welcome.startCert", localeId())}
            </button>
            <button
              type="button"
              class="cs-home-text-btn mt-2 w-full text-center text-[12px] text-muted-foreground"
              data-welcome-browse
              onClick={dismissWelcome}
            >
              {t("welcome.browse", localeId())}
            </button>
          </div>
        </div>
      </Show>
      <div class="cs-home">
        <div class="cs-home-bg" aria-hidden="true" />

        <main class="cs-home-main" data-home-page aria-labelledby="home-page-title">
          <div class="cs-home-top">
            <section class="cs-home-hero">
              <Show when={homeOffline()}>
                <span class="cs-home-eyebrow text-amber-200" data-offline>
                  {t("home.offline", localeId())}
                </span>
              </Show>

              <Show when={crashNote()}>
                <div
                  class="mx-auto mt-3 w-[min(720px,calc(100%-2rem))] rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 shadow-lg"
                  data-home-crash
                  role="status"
                >
                  <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-rose-200/90">
                    {t("home.crashTitle", localeId())}
                  </div>
                  <p class="mt-1 text-[13px] leading-relaxed text-rose-50/90">
                    {t("home.crashBody", localeId()).replace(
                      "{msg}",
                      (crashNote()?.message ?? "").slice(0, 160),
                    )}
                  </p>
                  <p class="mt-2 text-[12px] leading-snug text-rose-50/80" data-home-crash-tip>
                    {t("home.crashTip", localeId())}
                  </p>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1.5 w-full"
                    data-home-crash-tip-support-faq
                    onClick={() => {
                      try {
                        location.hash = "support";
                        document
                          .querySelector<HTMLElement>("[data-home-support]")
                          ?.scrollIntoView({ block: "nearest" });
                        document
                          .querySelector<HTMLElement>('[data-support-faq="crash"]')
                          ?.scrollIntoView({ block: "nearest" });
                      } catch {
                        /* */
                      }
                    }}
                  >
                    {t("home.crashTipSupport", localeId())}
                  </button>
                  <div class="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm"
                      data-home-crash-dismiss
                      onClick={() => dismissCrashBanner()}
                    >
                      {t("home.crashDismiss", localeId())}
                    </button>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm"
                      data-home-crash-reset
                      onClick={() => {
                        const ok = window.confirm(t("confirm.resetCertDevice", localeId()));
                        if (!ok) return;
                        resetLocalProgress("progress");
                        dismissCrashBanner();
                        refresh();
                      }}
                    >
                      {t("home.crashReset", localeId())}
                    </button>
                  </div>
                </div>
              </Show>

              <p class="cs-home-eyebrow">
                <span class="cs-home-live" />
                {t("home.eyebrow", localeId())}
              </p>
              <h1 class="cs-home-h1" data-home-hero id="home-page-title">
                {t("home.hero1", localeId())}
                <em>{t("home.hero2", localeId())}</em>
                <span class="block text-[0.92em] font-650 tracking-normal text-muted-foreground">
                  {t("home.hero3", localeId())}
                </span>
              </h1>
              <p class="cs-home-lede" data-home-lede>
                {t("home.lede", localeId())}
              </p>

              <ol
                class="mb-5 max-w-xl space-y-1.5 text-[12.5px] leading-snug text-muted-foreground"
                data-how-it-plays
              >
                <p
                  class="text-[12px] font-600 tracking-wide text-emerald-300/90"
                  data-home-loop-factory
                >
                  {t("home.loopFactory", localeId())}
                </p>
                <li>{t("home.how1", localeId())}</li>
                <li>{t("home.how2", localeId())}</li>
                <li>{t("home.how3", localeId())}</li>
              </ol>
              <div
                class="mb-4 max-w-xl rounded border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1.5 text-[12px] leading-snug"
                data-home-loop-tip
              >
                <div class="font-650 opacity-90" data-home-loop-tip-goal>
                  {t("home.loopTipGoal", localeId())}
                </div>
                <div class="opacity-85" data-home-loop-tip-blurb>
                  {t("home.loopTipBlurb", localeId())}
                </div>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mt-1.5 w-full"
                  data-home-loop-tip-support-faq
                  onClick={() => {
                    try {
                      location.hash = "support";
                      document
                        .querySelector<HTMLElement>("[data-home-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="mit"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  }}
                >
                  {t("home.loopTipSupport", localeId())}
                </button>
              </div>
              <div class="cs-home-actions">
                <Show
                  when={recent()[0]}
                  fallback={
                    <Button
                      class="cs-home-primary"
                      disabled={state() === "loading"}
                      aria-label={t("home.startCert", localeId())}
                      data-start-cert
                      onClick={() =>
                        openLab(t("home.certificationProject", localeId()), "inverter")
                      }
                    >
                      {state() === "loading" ? "…" : t("home.startCert", localeId())}
                    </Button>
                  }
                >
                  {(p) => (
                    <>
                      <Button
                        class="cs-home-primary"
                        onClick={() => navigate(`/project/${p().id}`)}
                      >
                        {t("home.continue", localeId())}
                      </Button>
                      <button
                        type="button"
                        class="cs-home-secondary"
                        aria-label={t("home.startCert", localeId())}
                        data-start-cert
                        onClick={() =>
                          openLab(t("home.certificationProject", localeId()), "inverter")
                        }
                      >
                        {t("home.newCert", localeId())}
                      </button>
                    </>
                  )}
                </Show>
                <Show when={!recent()[0]}>
                  <button
                    type="button"
                    class="cs-home-secondary"
                    data-home-blank
                    aria-label={t("home.blank", localeId())}
                    onClick={() => openLab(t("home.untitledProject", localeId()), "blank")}
                  >
                    {t("home.blank", localeId())}
                  </button>
                </Show>
              </div>

              <Show when={state() === "error"}>
                <div class="mt-6 max-w-md">
                  <StatePanel
                    state="error"
                    title={t("home.couldNotCreate", localeId())}
                    description={errorMessage()}
                    action={
                      <Button
                        variant="ghost"
                        aria-label={t("home.startCert", localeId())}
                        data-start-cert
                        onClick={() =>
                          openLab(t("home.certificationProject", localeId()), "inverter")
                        }
                      >
                        {t("home.tryAgain", localeId())}
                      </Button>
                    }
                  />
                </div>
              </Show>
            </section>

            <section class="cs-home-stage" aria-hidden="true">
              <div class="cs-home-stage-frame">
                <div class="cs-home-stage-grid" />
                <div class="cs-home-stage-schematic">
                  <div class="cs-hs-node cs-hs-in">A</div>
                  <div class="cs-hs-wire" />
                  <div class="cs-hs-node cs-hs-gate">
                    <span class="cs-hs-tri" />
                    <span class="cs-hs-bub" />
                  </div>
                  <div class="cs-hs-wire cs-hs-wire-on" />
                  <div class="cs-hs-node cs-hs-out">Y</div>
                </div>
                <div class="cs-home-stage-device">
                  <div class="cs-hs-glass">
                    <i data-on="1" />
                    <i data-on="1" />
                  </div>
                  <div class="cs-hs-key">A</div>
                </div>
                <div class="cs-home-stage-caption" data-home-stage-caption>
                  {t("home.stageCaption", localeId())}
                </div>
              </div>
            </section>
          </div>

          <section
            class="mb-6 rounded-2xl border border-primary/25 bg-primary/5 p-4"
            data-wishlist
            aria-label={t("home.steamBrand", localeId())}
          >
            {(() => {
              const cta = steamHomeCta(undefined, localeId());
              return (
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div
                      class="text-[12px] font-700 uppercase tracking-wide text-primary"
                      data-steam-brand
                    >
                      {t("home.steamBrand", localeId())}
                    </div>
                    <p class="mt-1 text-[13px] text-foreground/90" data-steam-blurb>
                      {cta.blurb}
                    </p>
                  </div>
                  <Show
                    when={cta.ready && cta.href}
                    fallback={
                      <button
                        type="button"
                        class="cs-btn cs-btn--sm shrink-0 opacity-90"
                        data-steam-cta="pending"
                        disabled
                        title={t("home.setSteamAppId", localeId())}
                      >
                        {cta.label}
                      </button>
                    }
                  >
                    <a
                      class="cs-btn cs-btn--sm shrink-0"
                      href={cta.href!}
                      target="_blank"
                      rel="noreferrer"
                      data-steam-cta="live"
                      aria-label={t("home.steamStore", localeId())}
                    >
                      {cta.label}
                    </a>
                  </Show>
                </div>
              );
            })()}
          </section>
          <section
            class="mb-6 grid gap-3 sm:grid-cols-3"
            data-store-features
            aria-label={t("home.whyCs", localeId())}
          >
            <div class="rounded-xl border border-border/70 bg-black/20 p-3">
              <div class="text-[12px] font-700 uppercase tracking-wide text-primary">
                {t("home.feat1t", localeId())}
              </div>
              <p class="mt-1 text-[12px] text-muted-foreground leading-snug">
                {t("home.feat1b", localeId())}
              </p>
            </div>
            <div class="rounded-xl border border-border/70 bg-black/20 p-3">
              <div class="text-[12px] font-700 uppercase tracking-wide text-primary">
                {t("home.feat2t", localeId())}
              </div>
              <p class="mt-1 text-[12px] text-muted-foreground leading-snug">
                {t("home.feat2b", localeId())}
              </p>
            </div>
            <div class="rounded-xl border border-border/70 bg-black/20 p-3">
              <div class="text-[12px] font-700 uppercase tracking-wide text-primary">
                {t("home.feat3t", localeId())}
              </div>
              <p class="mt-1 text-[12px] text-muted-foreground leading-snug">
                {t("home.feat3b", localeId())}
              </p>
            </div>
          </section>

          <section
            class="mb-6 rounded-2xl border border-border/70 bg-black/20 p-4"
            data-home-spine-map
            aria-label={t("home.teachingSpine", localeId())}
          >
            <div class="mb-1 text-[12px] font-700 uppercase tracking-wide text-primary">
              {t("home.teachingSpine", localeId())}
            </div>
            <p class="mb-3 text-[12px] leading-snug text-muted-foreground">
              {t("home.climbLabs", localeId())}
            </p>
            <ol class="grid gap-1.5 sm:grid-cols-2">
              <div
                class="mb-4 rounded-xl border border-sky-500/25 bg-sky-500/10 p-3"
                data-home-distinct-mastery
              >
                <div class="text-[12px] font-700 uppercase tracking-wide text-sky-100/90">
                  {t("mission.distinctMastery", localeId())}
                </div>
                <p
                  class="mt-0.5 text-[12px] leading-snug text-muted-foreground"
                  data-home-distinct-line
                >
                  {(() => {
                    const prog = distinctMasteryProgress(mergedHomeCompleted());
                    return t("mission.distinctMasteryLine", localeId())
                      .replace("{done}", String(prog.done))
                      .replace("{total}", String(prog.total));
                  })()}
                </p>
                <Show when={nextDistinctLab(mergedHomeCompleted())}>
                  {(nid) => (
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-2"
                      data-home-distinct-next
                      onClick={() => {
                        const id = nid();
                        const seed = seedForMissionId(id) ?? "blank";
                        openLab(id, seed as never, id);
                      }}
                    >
                      {t("mission.distinctMasteryNext", localeId()).replace("{id}", nid())}
                    </button>
                  )}
                </Show>
                <div class="mt-2 flex flex-wrap gap-1">
                  <For each={homeSpecialtyLabs(8)}>
                    {(lab) => (
                      <button
                        type="button"
                        class="rounded border border-border/60 px-1.5 py-0.5 font-mono text-[12px] text-muted-foreground hover:border-sky-400/50 hover:text-foreground"
                        data-home-specialty-lab={lab.id}
                        onClick={() => {
                          const seed = seedForMissionId(lab.id) ?? "blank";
                          openLab(lab.id, seed as never, lab.id);
                        }}
                      >
                        {lab.id.replace(/^sf\./, "")}
                      </button>
                    )}
                  </For>
                </div>
              </div>

              <For each={CURRICULUM_STAGES}>
                {(st) => {
                  const camp = loadCampaign();
                  const merged = Array.from(
                    new Set([
                      ...(loadMissionProgress().completed || []),
                      ...(camp.completed || []),
                    ]),
                  );
                  const unlocked = camp.certificationComplete || certificationComplete(merged);
                  return (
                    <li
                      class="flex items-start gap-2 rounded-lg border border-border/50 bg-background/40 px-2 py-1.5 text-[12px]"
                      classList={{
                        "border-primary/45 bg-primary/5":
                          unlocked && currentStage(merged)?.id === st.id,
                        "border-emerald-500/30 bg-emerald-500/5":
                          unlocked && (currentStage(merged)?.index ?? 0) > st.index,
                      }}
                      data-spine-stage={st.id}
                      data-spine-locked={unlocked ? "0" : "1"}
                      data-spine-current={
                        unlocked && currentStage(merged)?.id === st.id ? "1" : "0"
                      }
                      data-spine-beats={String(labPathBeatChunks(st, localeId()).length || 0)}
                    >
                      <span class="mt-0.5 font-700 text-primary">{st.index}</span>
                      <span class="min-w-0 flex-1">
                        <span class="font-650 text-foreground">
                          {stageCopy(st.id, localeId(), st).title}
                        </span>
                        <span class="mt-0.5 block text-[12px] text-muted-foreground">
                          {unlocked
                            ? stageCopy(st.id, localeId(), st).blurb
                            : t("home.unlocksAfterCert", localeId())}
                        </span>
                        <Show when={unlocked && st.labPath?.length}>
                          <span
                            class="mt-0.5 block text-[12px] font-600 leading-snug text-primary/90"
                            data-home-spine-beat
                            data-home-spine-beat-stage={st.id}
                          >
                            {(() => {
                              const chunks = labPathBeatChunks(st, localeId());
                              const n = chunks.length;
                              if (!n) return "";
                              const cur = currentStage(merged);
                              if (cur?.id === st.id) {
                                return stageProgressSummary(merged, localeId()).label;
                              }
                              if ((cur?.index ?? 0) > st.index) {
                                return t("home.beatsComplete", localeId()).replace(
                                  "{n}",
                                  String(n),
                                );
                              }
                              const theme = labBeatHint(st, 1, localeId());
                              return t("home.beatsAhead", localeId())
                                .replace("{n}", String(n))
                                .replace("{theme}", theme ? ` · ${theme}` : "");
                            })()}
                          </span>
                        </Show>
                      </span>
                    </li>
                  );
                }}
              </For>
            </ol>

            <Show
              when={(() => {
                tick();
                const camp = loadCampaign();
                const merged = mergedHomeCompleted();
                const certOk =
                  camp.certificationComplete ||
                  certificationProgress(merged).complete ||
                  certificationComplete(merged);
                if (!certOk) return null;
                const left = remainingRequiredInCurrentStage(merged, localeId());
                return left.length ? left : null;
              })()}
            >
              {(left) => (
                <div
                  class="mt-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3"
                  data-home-still-required
                >
                  <div class="text-[12px] font-700 uppercase tracking-wide text-amber-100/90">
                    {t("rail.stillRequired", localeId())}
                  </div>
                  <p class="mt-0.5 text-[12px] leading-snug text-muted-foreground">
                    {t("stage.requiredTip", localeId())}
                  </p>
                  <div class="mt-2 flex flex-wrap gap-1.5">
                    <For each={left()}>
                      {(x) => (
                        <button
                          type="button"
                          class="rounded-md border border-amber-500/40 bg-background/50 px-2 py-1 text-left text-[12px] text-foreground hover:border-amber-400/70"
                          data-home-still-required-chip={x.id}
                          data-still-required-chip
                          data-home-still-required-track={missionTrackOf(x) || undefined}
                          data-home-still-required-beat={
                            x.beat != null ? String(x.beat) : undefined
                          }
                          onClick={() => {
                            openLab(x.title || x.id, seedForMissionId(x.id) ?? "blank", x.id);
                          }}
                        >
                          <span class="block font-650">{x.title || x.id}</span>
                          <Show when={x.beat != null}>
                            <span
                              class="mt-0.5 block text-[12px] font-700 uppercase tracking-wide text-primary/90"
                              data-home-still-required-beat-label
                            >
                              {t("rail.requiredBeat", localeId())
                                .replace("{beat}", String(x.beat))
                                .replace("{beats}", String(x.beats ?? ""))
                                .replace("{theme}", x.beatTheme ? ` · ${x.beatTheme}` : "")}
                            </span>
                          </Show>
                          <Show when={missionTrackOf(x)}>
                            {(tr) => (
                              <span
                                class="mt-0.5 block text-[12px] uppercase tracking-wide opacity-80"
                                data-home-still-required-track-label
                              >
                                {tr() === "run"
                                  ? t("track.run", localeId())
                                  : tr() === "explain"
                                    ? t("track.explain", localeId())
                                    : t("track.build", localeId())}
                              </span>
                            )}
                          </Show>
                        </button>
                      )}
                    </For>
                  </div>
                </div>
              )}
            </Show>
          </section>

          <section
            class="mb-6 rounded-2xl border border-border/70 bg-black/20 p-4"
            data-weekly-syllabus
            aria-label={t("home.fourWeek", localeId())}
          >
            <div class="mb-2 flex items-center justify-between gap-2">
              <div class="text-[12px] font-700 uppercase tracking-wide text-primary">
                {t("home.syllabusTitle", localeId())}
              </div>
              <div class="text-[12px] font-600 text-muted-foreground" data-playtime>
                {t("home.studioTime", localeId())} {formatPlaytime(playMs())}
              </div>
            </div>
            <Show
              when={
                certificationComplete(mergedHomeCompleted()) || loadCampaign().certificationComplete
              }
            >
              <div
                class="mb-2 rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-[12px]"
                data-home-spine
              >
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span class="font-700 text-primary">{t("home.spineLabel", localeId())}</span>
                    <span class="text-muted-foreground">
                      {(() => {
                        const camp = loadCampaign();
                        const merged = Array.from(
                          new Set([
                            ...(loadMissionProgress().completed || []),
                            ...(camp.completed || []),
                          ]),
                        );
                        return spineProgressLine(
                          merged,
                          Math.min(17, camp.completed?.length || 0),
                          17,
                          { locale: localeId() },
                        );
                      })()}
                    </span>
                  </div>
                  <div class="flex flex-col items-end gap-0.5">
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm"
                      data-home-continue-lab
                      onClick={() => {
                        const camp = loadCampaign();
                        const merged = Array.from(
                          new Set([
                            ...(loadMissionProgress().completed || []),
                            ...(camp.completed || []),
                          ]),
                        );
                        // dynamic import avoided — use stages from already imported spineProgressLine module
                        const st = currentStage(merged);
                        const step =
                          st?.labPath?.find((id) => !merged.includes(id)) || st?.labPath?.[0];
                        const projects = listProjects();
                        const p =
                          projects[0] || createAndSaveProject(t("home.labContinue", localeId()));
                        if (step) {
                          sessionStorage.setItem(`cs:mission:${p.id}`, step);
                          sessionStorage.setItem(
                            `cs:labHint:${p.id}`,
                            JSON.stringify({ stageId: st!.id, stepId: step, at: Date.now() }),
                          );
                        }
                        navigate(`/project/${p.id}`);
                      }}
                    >
                      {t("home.continue", localeId())}
                    </button>
                    <Show
                      when={(() => {
                        const camp = loadCampaign();
                        const merged = Array.from(
                          new Set([
                            ...(loadMissionProgress().completed || []),
                            ...(camp.completed || []),
                          ]),
                        );
                        const st = currentStage(merged);
                        const step =
                          st?.labPath?.find((id) => !merged.includes(id)) || st?.labPath?.[0];
                        return labBeatForCapsule(st, step, localeId());
                      })()}
                    >
                      {(b) => (
                        <span
                          class="max-w-[14rem] text-right text-[12px] font-600 leading-snug text-primary/90"
                          data-home-continue-beat
                        >
                          {t("home.continueBeat", localeId())
                            .replace("{beat}", String(b().beat))
                            .replace("{beats}", String(b().beats))
                            .replace("{theme}", b().theme ? ` · ${b().theme}` : "")}
                        </span>
                      )}
                    </Show>
                  </div>
                </div>
              </div>
            </Show>
            <Show
              when={
                loadCampaign().certificationComplete ||
                certificationProgress(mergedHomeCompleted()).complete ||
                certificationProgress(mergedHomeCompleted()).done >= 3
              }
              fallback={
                <p class="mt-1 text-[12px] text-muted-foreground" data-home-syllabus-teaser>
                  {t("home.syllabusTeaser", localeId())}
                </p>
              }
            >
              <div data-home-syllabus>
                <p class="mt-1 text-[12px] text-muted-foreground">
                  {t("home.syllabusHoursHonesty", localeId())}
                </p>
                <ol class="mt-3 grid gap-2 sm:grid-cols-2">
                  {weeklySyllabusPlan(mergedHomeCompleted(), localeId()).map((w) => (
                    <li class="rounded-xl border border-border/60 bg-card/40 px-3 py-2">
                      <div class="text-[12px] font-700 text-muted-foreground">
                        {weekCopy(w, localeId()).weekLabel} · ~{weekCopy(w, localeId()).hoursLabel}
                      </div>
                      <div class="text-[13px] font-600">{weekCopy(w, localeId()).title}</div>
                      <p class="mt-0.5 text-[12px] text-muted-foreground leading-snug">
                        {weekCopy(w, localeId()).focus}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </Show>
          </section>
          <section class="cs-home-paths" aria-label={t("home.campaign", localeId())}>
            <div class="cs-home-paths-head">
              <h2>{t("home.startGate1", localeId())}</h2>
              <p>{t("home.sharedSpine", localeId())}</p>
            </div>

            <Show
              when={
                loadCampaign().certificationComplete ||
                certificationProgress(mergedHomeCompleted()).complete
              }
              fallback={
                <div
                  class="mb-5 rounded-2xl border border-border/60 bg-card/40 px-3 py-2.5"
                  data-scale-ladder-teaser
                >
                  <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
                    {t("home.scaleLadder", localeId())}
                  </div>
                  <p class="mt-0.5 text-[12px] text-muted-foreground">
                    {t("home.scaleUnlockBlurb", localeId())}
                  </p>
                </div>
              }
            >
              <div
                class="mb-5 overflow-x-auto rounded-2xl border border-border/70 bg-card/40 p-3"
                data-scale-ladder
              >
                <div class="mb-2 text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
                  {t("home.scaleLadder", localeId())}
                </div>
                <div class="flex min-w-max items-stretch gap-1.5">
                  <For each={[...SCALE_LADDER]}>
                    {(r) => (
                      <div
                        class="w-[7.5rem] rounded-xl border border-border/60 bg-black/20 px-2 py-2"
                        data-scale-id={r.id}
                        data-scale-maturity={scaleMaturityCopy(r.maturity, localeId())}
                        title={scaleRungCopy(r.id, localeId(), r).fantasy}
                      >
                        <div class="font-mono text-[12px] text-muted-foreground">
                          {scaleProgressLabelCopy(r, localeId())}
                        </div>
                        <div class="mt-0.5 text-[12px] font-650 leading-tight">
                          {scaleRungCopy(r.id, localeId(), r).title}
                        </div>
                        <div class="mt-1 text-[12px] leading-snug text-muted-foreground">
                          {scaleRungCopy(r.id, localeId(), r).efficiencyLabel}
                        </div>
                        <div
                          class="mt-1.5 text-[12px] font-700 uppercase tracking-wide"
                          classList={{
                            "text-emerald-400/90": r.maturity === "playable",
                            "text-amber-200/90": r.maturity === "partial",
                            "text-muted-foreground":
                              r.maturity === "stub" || r.maturity === "future",
                          }}
                        >
                          {scaleMaturityCopy(r.maturity, localeId())}
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </div>
              <div
                class="mt-3 rounded-2xl border border-border/50 bg-black/15 px-3 py-2.5 opacity-95"
                data-board-foundry-teaser
                data-board-foundry-locked="1"
              >
                <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
                  {t("home.boardFoundryTeaserTitle", localeId())}
                </div>
                <p class="mt-1 text-[12px] leading-snug text-muted-foreground">
                  {t("home.boardFoundryTeaserBlurb", localeId())}
                </p>
                <p class="mt-1 text-[12px] leading-snug text-amber-100/80" data-board-foundry-lock>
                  {t("home.boardFoundryTeaserLock", localeId())}
                </p>
              </div>
            </Show>

            <div class="mb-6 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4">
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-amber-200/90">
                    {t("home.certification", localeId())}
                  </div>
                  <div class="mt-1 text-[15px] font-650 tracking-normal">
                    {t("home.foundryBasics", localeId())}
                  </div>
                  <p class="mt-1 max-w-lg text-[12px] leading-relaxed text-muted-foreground">
                    {t("home.certSpineBlurb", localeId())}
                  </p>
                  <Show when={true}>
                    <p class="mt-2 font-mono text-[12px] text-muted-foreground">
                      {(() => {
                        const c = certificationProgress(mergedHomeCompleted());
                        return c.complete
                          ? t("home.certified", localeId())
                          : t("home.certProgress", localeId())
                              .replace("{done}", String(c.done))
                              .replace("{total}", String(c.total));
                      })()}
                    </p>
                    <p
                      class="mt-0.5 font-mono text-[12px] text-muted-foreground"
                      data-home-gate1-readiness
                      data-home-gate1-readiness-pct={gate1HomeReadiness()}
                    >
                      {t("status.gate1Readiness", localeId()).replace(
                        "{pct}",
                        String(gate1HomeReadiness()),
                      )}
                    </p>
                  </Show>
                </div>
                <div class="flex shrink-0 flex-col gap-2">
                  <Button
                    class="cs-home-primary"
                    disabled={state() === "loading"}
                    aria-label={t("home.startCert", localeId())}
                    data-start-cert
                    onClick={() => openLab(t("home.certificationProject", localeId()), "inverter")}
                  >
                    {state() === "loading" ? "…" : t("home.startCert", localeId())}
                  </Button>
                  <Show
                    when={
                      loadCampaign().certificationComplete ||
                      certificationProgress(mergedHomeCompleted()).complete ||
                      certificationProgress(mergedHomeCompleted()).done >= 5
                    }
                  >
                    <div class="flex flex-col gap-2" data-home-assess>
                      <a
                        class="text-center text-[12px] text-primary hover:underline"
                        href="/quiz?mode=practice"
                        aria-label={t("home.practiceQuiz", localeId())}
                        data-home-practice-quiz
                      >
                        {t("home.practiceQuiz", localeId())}
                      </a>
                      <a
                        class="text-center text-[12px] text-emerald-300/90 hover:underline"
                        href="/quiz?mode=exam"
                        aria-label={t("home.timedExam", localeId())}
                        data-home-exam
                      >
                        {examPassed()
                          ? t("home.gate1ExamPassed", localeId())
                          : t("home.gate1Exam", localeId())}
                      </a>
                      <Show when={examPassed()}>
                        <span
                          class="text-center text-[12px] font-600 uppercase tracking-wide text-emerald-300/90"
                          data-exam-badge
                        >
                          {t("home.examCleared", localeId())}
                        </span>
                      </Show>
                      <p
                        class="text-center text-[12px] leading-snug text-muted-foreground"
                        data-home-exam-tip
                      >
                        {t("home.examTip", localeId())}
                      </p>
                      <p
                        class="mt-1.5 text-center text-[12px] leading-snug text-violet-100/90"
                        data-home-gate2-after-cert
                      >
                        {t("home.gate2AfterCert", localeId())}
                      </p>
                      <a
                        class="text-center text-[12px] text-violet-200/90 hover:underline"
                        href="/quiz?mode=path"
                        aria-label={t("rail.openPathQuiz", localeId())}
                        data-home-gate2-path-quiz
                      >
                        {t("rail.openPathQuiz", localeId())}
                      </a>
                      <button
                        type="button"
                        class="cs-btn cs-btn--xs mt-1.5 w-full"
                        data-home-exam-tip-support-faq
                        onClick={() => {
                          try {
                            location.hash = "support";
                            document
                              .querySelector<HTMLElement>("[data-home-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="exam"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        }}
                      >
                        {t("home.examTipSupport", localeId())}
                      </button>
                    </div>
                  </Show>
                  <a
                    class="text-center text-[12px] text-amber-200/90 hover:underline"
                    href="/quiz?mode=delayed"
                    aria-label={t("home.delayedQuiz", localeId())}
                    data-home-delayed
                  >
                    {t("home.delayedRetrieval", localeId())}
                    <span
                      class="mt-0.5 block text-[12px] text-muted-foreground"
                      data-home-delayed-status
                    >
                      {formatDelayedCountdown(Date.now(), localeId())}
                      {delayedStatusSuffix(Date.now(), localeId())}
                    </span>
                    <span
                      class="mt-0.5 block text-[12px] leading-snug text-muted-foreground"
                      data-home-delayed-tip
                    >
                      {t("home.delayedTip", localeId())}
                    </span>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1.5 w-full"
                      data-home-delayed-tip-support-faq
                      onClick={() => {
                        try {
                          location.hash = "support";
                          document
                            .querySelector<HTMLElement>("[data-home-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="exam"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      }}
                    >
                      {t("home.delayedTipSupport", localeId())}
                    </button>
                  </a>
                  <Show when={pathDelayedReady()}>
                    <a
                      class="text-center text-[12px] text-violet-200/90 hover:underline"
                      href="/quiz?mode=path"
                      aria-label={t("home.pathDelayed", localeId())}
                      data-home-path-delayed
                      onClick={() => {
                        try {
                          markPathDelayedComplete();
                        } catch {
                          /* */
                        }
                      }}
                    >
                      {t("home.pathDelayed", localeId())}
                      <span class="mt-0.5 block text-[12px] text-muted-foreground">
                        {t("home.pathDelayedBlurb", localeId())}
                      </span>
                      <span
                        class="mt-0.5 block text-[12px] leading-snug text-muted-foreground"
                        data-home-path-delayed-tip
                      >
                        {t("home.pathDelayedTip", localeId())}
                      </span>
                      <span
                        class="mt-0.5 block text-[12px] leading-snug text-violet-100/85"
                        data-home-gate2-path-tip
                      >
                        {t("mission.gate2PathTip", localeId())}
                      </span>
                      <button
                        type="button"
                        class="cs-btn cs-btn--xs mt-1.5 w-full"
                        data-home-path-delayed-tip-support-faq
                        onClick={() => {
                          try {
                            location.hash = "support";
                            document
                              .querySelector<HTMLElement>("[data-home-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="pathChoice"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        }}
                      >
                        {t("home.pathDelayedTipSupport", localeId())}
                      </button>
                    </a>
                  </Show>
                  <Show
                    when={
                      loadCampaign().certificationComplete ||
                      certificationProgress(mergedHomeCompleted()).complete ||
                      certificationProgress(mergedHomeCompleted()).done >= 5
                    }
                  >
                    <a
                      class="text-center text-[12px] text-muted-foreground hover:underline"
                      href="/quiz?mode=heldout"
                      data-home-heldout
                    >
                      {t("home.heldOutForm", localeId())}
                    </a>
                  </Show>
                </div>
              </div>
            </div>

            <Show
              when={
                loadCampaign().certificationComplete ||
                certificationProgress(mergedHomeCompleted()).complete
              }
              fallback={
                <div
                  class="rounded-2xl border border-border/60 bg-card/40 px-4 py-3"
                  data-paths-locked
                >
                  <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
                    {t("home.architecturePaths", localeId())}
                  </div>
                  <p class="mt-1 text-[13px] leading-snug text-foreground/90">
                    {t("home.pathsUnlockBlurb", localeId())}
                  </p>
                  <button
                    type="button"
                    class="cs-home-secondary mt-3"
                    data-paths-locked-start
                    onClick={() => openLab(t("home.certificationProject", localeId()), "inverter")}
                  >
                    {t("home.startCert", localeId())}
                  </button>
                </div>
              }
            >
              <div class="cs-home-paths-head">
                <h2>{t("home.pathsTitle", localeId())}</h2>
                <p>{t("home.pathsBlurb", localeId())}</p>
              </div>
              <Show
                when={(() => {
                  tick();
                  const c = loadCampaign();
                  return c.pathId ? c : null;
                })()}
              >
                {(c) => {
                  const camp = c();
                  const path = ARCHITECTURE_PATHS.find((p) => p.id === camp.pathId);
                  const pc = pathCopy(
                    camp.pathId,
                    localeId(),
                    path || { title: camp.pathId || "" },
                  );
                  const dc = difficultyCopy(
                    camp.difficulty,
                    localeId(),
                    PATH_DIFFICULTIES.find((d) => d.id === camp.difficulty) || {
                      title: camp.difficulty || "standard",
                      blurb: "",
                    },
                  );
                  return (
                    <p
                      class="mb-2 flex flex-wrap items-center gap-1 font-mono text-[12px] text-muted-foreground"
                      data-home-path-status
                      data-home-path-id={camp.pathId || ""}
                      data-home-path-difficulty={camp.difficulty || "standard"}
                    >
                      <span>{pc.title}</span>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        class="rounded border border-border/60 px-1 py-0.5 text-[12px] hover:border-teal-500/50 hover:text-foreground"
                        data-home-difficulty-cycle
                        title={t("status.cycleDifficultyTip", localeId())}
                        aria-label={t("status.cycleDifficultyTip", localeId())}
                        onClick={() => {
                          const order = ["gentle", "standard", "hardline"] as const;
                          const cur = camp.difficulty || pathDifficulty() || "standard";
                          const ix = order.indexOf(cur as (typeof order)[number]);
                          const next = order[(ix + 1) % order.length] ?? "standard";
                          setCampaignDifficulty(next);
                          setPathDifficulty(next);
                          refresh();
                        }}
                      >
                        {dc.title}
                      </button>
                      <Show when={camp.pathId && camp.difficulty}>
                        <span aria-hidden="true">·</span>
                        <span data-home-path-score title={t("status.pathChallengeTip", localeId())}>
                          {t("status.pathChallenge", localeId()).replace(
                            "{score}",
                            String(
                              pathChallengeScore(
                                camp.pathId as import("../lib/campaignPaths").ArchitecturePathId,
                                (camp.difficulty ||
                                  "standard") as import("../lib/campaignPaths").PathDifficulty,
                              ),
                            ),
                          )}
                        </span>
                      </Show>
                    </p>
                  );
                }}
              </Show>
              <div
                class="mb-3 flex flex-wrap gap-2"
                data-path-difficulty
                role="group"
                aria-label={t("home.pathDifficultyLabel", localeId())}
              >
                <For each={PATH_DIFFICULTIES}>
                  {(diff) => {
                    const dc = difficultyCopy(diff.id, localeId(), diff);
                    const on = () => pathDifficulty() === diff.id;
                    return (
                      <button
                        type="button"
                        data-path-difficulty-pick={diff.id}
                        class="rounded-md border px-2.5 py-1.5 text-left text-[12px] transition-colors"
                        classList={{
                          "border-teal-500/70 bg-teal-500/15 text-foreground": on(),
                          "border-border bg-background/40 text-muted-foreground hover:border-teal-500/40":
                            !on(),
                        }}
                        title={dc.blurb}
                        aria-pressed={on()}
                        onClick={() => setPathDifficulty(diff.id)}
                      >
                        <span class="font-medium tracking-wide">{dc.title}</span>
                      </button>
                    );
                  }}
                </For>
              </div>
              <div class="cs-home-path-grid">
                <For each={ARCHITECTURE_PATHS}>
                  {(path) => {
                    const pc = pathCopy(path.id, localeId(), path);
                    const short = pc.short || path.short;
                    return (
                      <button
                        type="button"
                        data-path-pick={path.id}
                        class="cs-home-path cs-home-path-teal"
                        onClick={() => {
                          const camp = loadCampaign();
                          if (
                            !camp.certificationComplete &&
                            !certificationProgress(mergedHomeCompleted()).complete
                          ) {
                            openLab(t("home.certificationProject", localeId()), "inverter");
                            return;
                          }
                          // Exam is a readiness badge, not a path softlock (matches needsPathChoice)
                          chooseArchitecturePath(path.id, pathDifficulty());
                          try {
                            const campNow = loadCampaign();
                            const merged = mergedHomeCompleted();
                            const st = currentStage(
                              merged.length ? merged : campNow.completed || [],
                            );
                            const first = st?.labPath?.[0] || "sf.alu-or";
                            const seed = seedForMissionId(first) ?? "alu-or";
                            const title =
                              t("home.pathLabName", localeId())
                                .replace("{short}", short || path.id)
                                .replace("{lab}", capsuleTitle(first, localeId()) || first) ||
                              capsuleTitle(first, localeId()) ||
                              first;
                            openLab(title, seed, first);
                          } catch {
                            openLab(
                              t("home.pathLabName", localeId()).replace(
                                "{short}",
                                short || path.id,
                              ),
                              "alu-or",
                              "sf.alu-or",
                            );
                          }
                        }}
                      >
                        <span
                          class="cs-home-path-kicker"
                          data-path-hardness={path.hardness}
                          aria-label={t("path.hardnessAria", localeId()).replace(
                            "{n}",
                            String(path.hardness),
                          )}
                        >
                          <span aria-hidden="true">★{path.hardness}</span>
                          {path.isaId ? ` · ${short}` : t("home.pathGatesSuffix", localeId())}
                        </span>
                        <span class="cs-home-path-title">{pc.title}</span>
                        <span class="cs-home-path-blurb">{pc.blurb}</span>
                        <span class="cs-home-path-go">
                          {!(
                            loadCampaign().certificationComplete ||
                            certificationProgress(mergedHomeCompleted()).complete
                          )
                            ? t("home.certifyFirst", localeId())
                            : t("home.enterPath", localeId())}
                        </span>
                      </button>
                    );
                  }}
                </For>
              </div>
            </Show>
          </section>

          <Show when={recent().length > 0}>
            <section class="cs-home-recent-block" aria-label={t("home.recent", localeId())}>
              <div class="cs-home-recent-head">
                <h2>{t("home.recent", localeId())}</h2>
                <button type="button" class="cs-home-text-btn" onClick={refresh}>
                  {t("home.refresh", localeId())}
                </button>
              </div>
              <ul class="cs-home-recent-list">
                <For each={recent()}>
                  {(p) => (
                    <li>
                      <button
                        type="button"
                        class="cs-home-recent-item"
                        onClick={() => navigate(`/project/${p.id}`)}
                      >
                        <span class="cs-home-recent-name">{p.name}</span>
                        <span class="cs-home-recent-meta">
                          {new Date(p.updatedAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </button>
                    </li>
                  )}
                </For>
              </ul>
            </section>
          </Show>

          <section
            class="cs-home-softlock mt-10 border-t border-border/50 pt-6"
            aria-label={t("home.recovery", localeId())}
            data-reset-progress
          >
            <h2 class="text-sm font-650 tracking-normal text-muted-foreground">
              {t("home.backupTitle", localeId())}
            </h2>
            <p class="mt-1 max-w-xl text-[12px] text-muted-foreground">
              {t("home.backupBlurb", localeId())}
            </p>
            <p
              class="mt-2 max-w-xl text-[12px] leading-snug text-muted-foreground"
              data-home-softlock-stranger-tip
              data-softlock-stranger-tip
            >
              {SOFTLOCK_STRANGER_TIP}
            </p>
            <p
              class="mt-1 max-w-xl text-[12px] leading-snug text-muted-foreground/90"
              data-home-softlock-stranger-law
              data-softlock-stranger-law
            >
              {SOFTLOCK_STRANGER_LAW}
            </p>
            <p
              class="mt-2 max-w-xl text-[12px] leading-snug text-muted-foreground"
              data-cloud-disclaimer
              data-home-cloud-disclaimer
            >
              {t("settings.cloud", localeId())}
            </p>
            <div class="mt-3 flex flex-wrap gap-2" data-home-backup>
              <button
                type="button"
                class="cs-btn cs-btn--sm"
                data-backup-export
                data-home-backup-export
                onClick={() => {
                  try {
                    downloadLocalBackup();
                    track({ type: "session_start" });
                  } catch (e) {
                    window.alert(t("home.backupFailed", localeId()));
                  }
                }}
              >
                {t("home.backupExport", localeId())}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--sm"
                data-backup-import
                data-home-backup-import
                onClick={() => {
                  const input = document.createElement("input");
                  input.type = "file";
                  input.accept = "application/json,.json";
                  input.onchange = async () => {
                    const file = input.files?.[0];
                    if (!file) return;
                    try {
                      const text = await file.text();
                      const data = parseBackupJson(text);
                      const r = applyLocalBackup(data);
                      if (!r.ok) throw new Error(t("home.restoreFailed", localeId()));
                      refresh();
                      window.alert(t("home.backupRestored", localeId()));
                      window.location.reload();
                    } catch (e) {
                      window.alert(t("home.restoreFailed", localeId()));
                    }
                  };
                  input.click();
                }}
              >
                {t("home.backupImport", localeId())}
              </button>
            </div>

            <details
              class="cs-home-card mt-6 max-w-xl"
              data-home-support
              id="support"
              open={homeSupportOpen() ? true : undefined}
              onToggle={(e) => {
                const el = e.currentTarget as HTMLDetailsElement;
                setHomeSupportOpen(el.open);
                if (typeof history !== "undefined" && typeof location !== "undefined") {
                  if (el.open && location.hash !== "#support") {
                    history.replaceState(null, "", "#support");
                  } else if (!el.open && location.hash === "#support") {
                    history.replaceState(null, "", location.pathname + location.search);
                  }
                }
              }}
            >
              <summary class="cursor-pointer list-none">
                <h2 class="text-sm font-650 tracking-normal">{t("home.support", localeId())}</h2>
                <p class="mt-1 text-[12px] leading-snug text-muted-foreground">
                  {t("home.supportBlurb", localeId())}
                </p>
                <p class="mt-1 text-[12px] font-600 text-sky-200/90" data-home-support-open-hint>
                  {t("home.supportOpen", localeId())}
                </p>
              </summary>
              <ul class="mt-3 space-y-2" data-home-support-list>
                <For each={supportFaqItems(localeId())}>
                  {(item) => (
                    <li
                      class="rounded-lg border border-border/50 bg-background/30 px-2.5 py-2"
                      data-home-support-faq={item.id}
                    >
                      <div class="text-[12px] font-650 leading-snug" data-home-support-q>
                        {item.q}
                      </div>
                      <div
                        class="mt-0.5 text-[12px] leading-snug text-muted-foreground"
                        data-home-support-a
                      >
                        {item.a}
                      </div>
                      <Show when={item.id === "mit"}>
                        <details
                          class="mt-2 rounded-md border border-sky-500/25 bg-sky-950/20 px-2 py-1.5"
                          data-home-support-gate2-catalog
                        >
                          <summary
                            class="cursor-pointer list-none text-[12px] font-650 text-sky-200/95"
                            data-home-support-gate2-open
                          >
                            {t("support.gate2CatalogOpen", localeId())}
                          </summary>
                          <p
                            class="mt-1 text-[12px] leading-snug text-muted-foreground"
                            data-home-support-gate2-blurb
                          >
                            {t("support.gate2CatalogBlurb", localeId())}
                          </p>
                          <p
                            class="mt-1.5 text-[12px] leading-snug text-sky-100/85 whitespace-pre-wrap"
                            data-home-support-gate2-body
                          >
                            {gate2TransferCatalog(localeId())}
                          </p>
                        </details>
                      </Show>
                    </li>
                  )}
                </For>
              </ul>
            </details>

            <button
              type="button"
              class="cs-home-text-btn mt-4 text-amber-300/90"
              data-reset-progress-btn
              onClick={() => {
                setHomeSupportOpen(true);
                try {
                  if (typeof location !== "undefined" && location.hash !== "#support") {
                    history.replaceState(null, "", "#support");
                  }
                } catch {
                  /* */
                }
                const ok = window.confirm(t("confirm.resetCertDevice", localeId()));
                if (!ok) return;
                resetLocalProgress("progress");
                refresh();
                try {
                  track({ type: "session_start" });
                } catch {
                  /* */
                }
              }}
            >
              {t("home.resetProgress", localeId())}
            </button>
            <button
              type="button"
              class="cs-home-text-btn mt-2 text-amber-300/90"
              data-reset-prefs-btn
              onClick={() => {
                setHomeSupportOpen(true);
                try {
                  if (typeof location !== "undefined" && location.hash !== "#support") {
                    history.replaceState(null, "", "#support");
                  }
                } catch {
                  /* */
                }
                const ok = window.confirm(t("confirm.resetCertAndPrefs", localeId()));
                if (!ok) return;
                resetLocalProgress("progress_and_prefs");
                refresh();
                try {
                  track({ type: "session_start" });
                } catch {
                  /* */
                }
              }}
            >
              {t("home.resetProgressAndPrefs", localeId())}
            </button>
            <p class="mt-1 max-w-xl text-[12px] text-muted-foreground">
              {t("home.resetBlurb", localeId())}
            </p>
            <p class="mt-1 max-w-xl text-[12px] text-muted-foreground">
              {t("home.resetPrefsBlurb", localeId())}
            </p>
          </section>
        </main>
      </div>
    </>
  );
}
