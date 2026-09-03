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
import { t, setLocale, configuredLocale, availableLocales, type LocaleId } from "../lib/i18n";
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
import { resetLocalProgress } from "../lib/softlockRecovery";
import { HomeWelcome } from "./HomeWelcome";
import { HomeLearnOverview, type LearningStageView } from "./HomeLearnOverview";
import { HomeHeader, type HomeDestination } from "./HomeHeader";
import { HomeRecentProjects } from "./HomeRecentProjects";
import { HomeProjectLauncher } from "./HomeProjectLauncher";
import { HomeSupportCenter } from "./HomeSupportCenter";
import { HomeRecoveryCenter } from "./HomeRecoveryCenter";
import { HomeStatusCenter } from "./HomeStatusCenter";
import type { ExperienceId } from "../lib/experience";
import { FIRST_HOUR_CAMPAIGN_ID } from "../lib/firstHourCampaign";
import "./HomeSecondarySurfaces.css";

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

function homeDestinationFromHash(hash: string): HomeDestination {
  const destination = hash.replace(/^#/, "");
  if (
    destination === "learn" ||
    destination === "support" ||
    destination === "recovery" ||
    destination === "store"
  ) {
    return destination;
  }
  return "projects";
}

function learningStageSummary(id: string, locale: LocaleId): string {
  if (id === "boolean") return t("learn.stage.boolean", locale);
  if (id === "sequential") return t("learn.stage.sequential", locale);
  if (id === "width") return t("learn.stage.width", locale);
  if (id === "structure") return t("learn.stage.structure", locale);
  if (id === "rv32i_build") return t("learn.stage.rv32i_build", locale);
  return t("learn.stage.pipeline", locale);
}

export function HomePage() {
  let homeBackgroundEl: HTMLDivElement | undefined;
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

  const learningOverview = createMemo(() => {
    tick();
    const merged = mergedHomeCompleted();
    const campaign = loadCampaign();
    const certification = certificationProgress(merged);
    const certified = campaign.certificationComplete || certification.complete;
    const activeStage = certified ? currentStage(merged) : null;
    const displayedStage = activeStage ?? CURRICULUM_STAGES[0]!;
    const stageMissionIds = Array.from(
      new Set(CURRICULUM_STAGES.flatMap((stage) => stage.labPath)),
    );
    const stageDone = stageMissionIds.filter((id) => merged.includes(id)).length;
    const nextMissionId = certified
      ? (activeStage?.labPath.find((id) => !merged.includes(id)) ?? activeStage?.labPath[0])
      : certification.nextId;
    const distinct = distinctMasteryProgress(merged);
    const stages: LearningStageView[] = CURRICULUM_STAGES.map((stage) => {
      const complete = stage.requiredIds.every((id) => merged.includes(id));
      return {
        id: stage.id,
        index: stage.index,
        title: stageCopy(stage.id, localeId(), stage).title,
        summary: learningStageSummary(stage.id, localeId()),
        labCount: stage.labPath.length,
        status: !certified
          ? stage.index === 1
            ? "up-next"
            : "locked"
          : complete
            ? "complete"
            : activeStage?.id === stage.id
              ? "current"
              : stage.index === (activeStage?.index ?? 0) + 1
                ? "up-next"
                : "locked",
      };
    });
    return {
      certified,
      progressDone: certified ? certification.done + stageDone : certification.done,
      progressTotal: certified ? certification.total + stageMissionIds.length : certification.total,
      currentTitle: certified
        ? stageCopy(displayedStage.id, localeId(), displayedStage).title
        : t("learn.certTitle", localeId()),
      currentSummary: certified
        ? learningStageSummary(displayedStage.id, localeId())
        : t("learn.certSummary", localeId()),
      currentMeta: certified
        ? t("learn.continueMeta", localeId())
        : t("learn.certMeta", localeId()),
      nextMissionId,
      stages,
      distinct,
    };
  });

  const [homeDestination, setHomeDestination] = createSignal<HomeDestination>(
    homeDestinationFromHash(typeof location === "undefined" ? "" : location.hash),
  );
  function openHomeDestination(destination: HomeDestination, focusHeading = true) {
    setHomeDestination(destination);
    if (typeof history !== "undefined") {
      const hash = destination === "projects" ? "" : `#${destination}`;
      history.replaceState(null, "", `${location.pathname}${location.search}${hash}`);
    }
    if (focusHeading) {
      queueMicrotask(() => {
        document
          .querySelector<HTMLElement>(`[data-home-destination-heading="${destination}"]`)
          ?.focus({ preventScroll: true });
      });
    }
  }

  onMount(() => {
    const sync = () => {
      const destination = homeDestinationFromHash(
        typeof location === "undefined" ? "" : location.hash,
      );
      setHomeDestination(destination);
      if (destination === "support") {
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
  function openLab(
    name: string,
    seed: StarterSpec["seed"] | string,
    missionId?: string,
    playFirstRun = false,
    experience: ExperienceId = "play",
  ) {
    setState("loading");
    setErrorMessage(undefined);
    try {
      const project = createAndSaveProject(name);
      const isFreePlay = playFirstRun || ((seed === "blank" || seed === "or") && !missionId);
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
          experience,
          ...(playFirstRun ? { playCampaign: FIRST_HOUR_CAMPAIGN_ID } : {}),
          workspaceMode: isFreePlay ? "freeplay" : "mission",
          ...(!playFirstRun && durableMissionId ? { missionId: durableMissionId } : {}),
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
        if (seed === "inverter" && !playFirstRun)
          sessionStorage.setItem(`cs:mission:${project.id}`, "sf.blink");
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

  function enterExperience(experience: ExperienceId) {
    if (experience === "classroom") {
      navigate("/quiz?mode=practice&experience=classroom&assignment=intro-inverter-v1");
      return;
    }
    // Both Play and Studio intentionally enter the same canonical project route.
    openLab(
      experience === "play" ? "Play machine" : "Studio project",
      experience === "play" ? "play-first-light" : "blank",
      undefined,
      experience === "play",
      experience,
    );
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
      <HomeWelcome
        open={welcomeOpen()}
        locale={localeId()}
        inertTarget={() => document.querySelector<HTMLElement>("#root") ?? homeBackgroundEl}
        restoreFocus={() =>
          document.querySelector<HTMLElement>("[data-home-new-project]") ??
          document.querySelector<HTMLElement>("[data-home-continue-project]") ??
          document.querySelector<HTMLElement>("[data-home-destination='projects']")
        }
        onDismiss={dismissWelcome}
        onStartPlay={() => {
          dismissWelcome();
          openLab(t("welcome.playProject", localeId()), "play-first-light", undefined, true);
        }}
        onOpenSupport={() => {
          dismissWelcome();
          openHomeDestination("support");
          queueMicrotask(() => {
            document
              .querySelector<HTMLElement>('[data-support-faq="softlock"]')
              ?.scrollIntoView({ block: "nearest" });
          });
        }}
      />
      <div ref={homeBackgroundEl} class="cs-home">
        <div class="cs-home-bg" aria-hidden="true" />

        <main class="cs-home-main" data-home-page aria-label={t("home.destinationNav", localeId())}>
          <HomeHeader
            locale={localeId()}
            destination={homeDestination()}
            onDestinationChange={openHomeDestination}
          />

          <Show when={homeDestination() !== "projects"}>
            <header class="cs-home-destination-intro">
              <h1 tabindex="-1" data-home-destination-heading={homeDestination()}>
                {homeDestination() === "learn"
                  ? t("home.learnDestination", localeId())
                  : homeDestination() === "support"
                    ? t("home.supportDestination", localeId())
                    : homeDestination() === "recovery"
                      ? t("home.recoveryDestination", localeId())
                      : t("home.storeDestination", localeId())}
              </h1>
              <p>
                {homeDestination() === "learn"
                  ? t("home.learnDestinationBlurb", localeId())
                  : homeDestination() === "support"
                    ? t("home.supportDestinationBlurb", localeId())
                    : homeDestination() === "recovery"
                      ? t("home.recoveryDestinationBlurb", localeId())
                      : t("home.storeDestinationBlurb", localeId())}
              </p>
            </header>
          </Show>

          <HomeProjectLauncher
            locale={localeId()}
            hidden={homeDestination() !== "projects"}
            loading={state() === "loading"}
            recentProject={recent()[0]}
            notices={
              <>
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
              </>
            }
            errorState={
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
            }
            onContinueProject={(projectId) => navigate(`/project/${projectId}`)}
            onOpenSupport={() => openHomeDestination("support")}
            onEnterExperience={enterExperience}
          />

          <HomeStatusCenter locale={localeId()} hidden={homeDestination() !== "store"} />

          <div data-home-destination-panel="learn" hidden={homeDestination() !== "learn"}>
            <HomeLearnOverview
              locale={localeId()}
              certified={learningOverview().certified}
              progressDone={learningOverview().progressDone}
              progressTotal={learningOverview().progressTotal}
              currentTitle={learningOverview().currentTitle}
              currentSummary={learningOverview().currentSummary}
              currentMeta={learningOverview().currentMeta}
              nextActionLabel={
                learningOverview().certified
                  ? t("home.continue", localeId())
                  : t("learn.startCertification", localeId())
              }
              stages={learningOverview().stages}
              studioTime={formatPlaytime(playMs())}
              distinctDone={learningOverview().distinct.done}
              distinctTotal={learningOverview().distinct.total}
              retentionStatus={formatDelayedCountdown(Date.now(), localeId())}
              retentionReady={delayedReadyOrDebug()}
              onNext={() => {
                const overview = learningOverview();
                if (!overview.certified) {
                  openLab(t("home.certificationProject", localeId()), "inverter");
                  return;
                }
                const id = overview.nextMissionId;
                if (!id) return;
                openLab(capsuleTitle(id, localeId()) || id, seedForMissionId(id) ?? "blank", id);
              }}
              onOpenElective={() => {
                const id = nextDistinctLab(mergedHomeCompleted()) ?? "sf.blink";
                openLab(id, seedForMissionId(id) ?? "blank", id);
              }}
            />
          </div>

          <details
            class="cs-learn-depth"
            data-home-destination-panel="learn"
            hidden={homeDestination() !== "learn"}
          >
            <summary>{t("learn.detailsSummary", localeId())}</summary>
            <section
              class="mb-6 rounded-2xl border border-border/70 bg-black/20 p-4"
              data-home-spine-map
              data-home-destination-panel="learn"
              hidden={homeDestination() !== "learn"}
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
              data-home-destination-panel="learn"
              hidden={homeDestination() !== "learn"}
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
                  certificationComplete(mergedHomeCompleted()) ||
                  loadCampaign().certificationComplete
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
                          {weekCopy(w, localeId()).weekLabel} · ~
                          {weekCopy(w, localeId()).hoursLabel}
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
            <section
              class="cs-home-paths"
              aria-label={t("home.campaign", localeId())}
              data-home-destination-panel="learn"
              hidden={homeDestination() !== "learn"}
            >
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
                  <p
                    class="mt-1 text-[12px] leading-snug text-amber-100/80"
                    data-board-foundry-lock
                  >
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
                      onClick={() =>
                        openLab(t("home.certificationProject", localeId()), "inverter")
                      }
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
                      onClick={() =>
                        openLab(t("home.certificationProject", localeId()), "inverter")
                      }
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
                          <span
                            data-home-path-score
                            title={t("status.pathChallengeTip", localeId())}
                          >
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
          </details>

          <Show when={recent().length > 0}>
            <HomeRecentProjects
              locale={localeId()}
              projects={recent()}
              hidden={homeDestination() !== "projects"}
              onRefresh={refresh}
              onOpen={(projectId) => navigate(`/project/${projectId}`)}
            />
          </Show>

          <div
            data-home-operations
            hidden={homeDestination() !== "recovery" && homeDestination() !== "support"}
          >
            <HomeSupportCenter locale={localeId()} hidden={homeDestination() !== "support"} />
            <HomeRecoveryCenter
              locale={localeId()}
              hidden={homeDestination() !== "recovery"}
              onExport={() => {
                try {
                  downloadLocalBackup();
                  track({ type: "session_start" });
                } catch {
                  window.alert(t("home.backupFailed", localeId()));
                }
              }}
              onImportText={async (text) => {
                try {
                  const data = parseBackupJson(text);
                  const result = applyLocalBackup(data);
                  if (!result.ok) throw new Error(t("home.restoreFailed", localeId()));
                  refresh();
                  window.alert(t("home.backupRestored", localeId()));
                  window.location.reload();
                } catch {
                  window.alert(t("home.restoreFailed", localeId()));
                }
              }}
              onResetProgress={() => {
                if (!window.confirm(t("confirm.resetCertDevice", localeId()))) return;
                resetLocalProgress("progress");
                refresh();
                track({ type: "session_start" });
              }}
              onResetAll={() => {
                if (!window.confirm(t("confirm.resetCertAndPrefs", localeId()))) return;
                resetLocalProgress("progress_and_prefs");
                refresh();
                track({ type: "session_start" });
              }}
            />
          </div>
        </main>
      </div>
    </>
  );
}
