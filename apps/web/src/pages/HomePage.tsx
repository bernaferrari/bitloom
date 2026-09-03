import { loadFirstRun, markWelcomeSeen, loadCrashes, type CrashNote } from "../lib/telemetry";
import { createMemo, createSignal, Show, onMount, onCleanup } from "solid-js";
import { t, configuredLocale, type LocaleId } from "../lib/i18n";
import { useNavigate } from "@solidjs/router";
import { Button, StatePanel } from "@signal-foundry/ui";
import { createAndSaveProject, listProjects, loadProject, saveProject } from "../lib/projectStore";
import { track } from "../lib/analytics";
import type { StarterSpec } from "../lib/starters";
import { flushPlaySession, loadPlaytime, startPlaySession } from "../lib/playtime";
import { livingLabForMission } from "../lib/domainLivingLabs";
import { seedForMissionId } from "../lib/missionSeed";
import { applyLocalBackup, downloadLocalBackup, parseBackupJson } from "../lib/localBackup";
import { resetLocalProgress } from "../lib/softlockRecovery";
import { HomeWelcome } from "./HomeWelcome";
import { HomeLearnOverview } from "./HomeLearnOverview";
import { HomeHeader, type HomeDestination } from "./HomeHeader";
import { HomeRecentProjects } from "./HomeRecentProjects";
import { HomeProjectLauncher } from "./HomeProjectLauncher";
import { HomeSupportCenter } from "./HomeSupportCenter";
import { HomeRecoveryCenter } from "./HomeRecoveryCenter";
import { HomeStatusCenter } from "./HomeStatusCenter";
import type { ExperienceId } from "../lib/experience";
import { FIRST_HOUR_CAMPAIGN_ID } from "../lib/firstHourCampaign";
import { projectInExperience } from "../lib/projectExperience";
import "./HomeSecondarySurfaces.css";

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

export function HomePage() {
  let homeBackgroundEl: HTMLDivElement | undefined;
  const localeId = () => configuredLocale() as LocaleId;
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
    let session = startPlaySession(loadPlaytime());
    const timer = window.setInterval(() => {
      session = flushPlaySession(session);
    }, 15000);
    onCleanup(() => {
      window.clearInterval(timer);
      flushPlaySession(session);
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

  function openProjectAs(projectId: string, experience: "play" | "studio") {
    const project = loadProject(projectId);
    if (!project) return;
    const next = projectInExperience(project, experience);
    if (!next) return;
    saveProject(next);
    navigate(`/project/${next.id}`);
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
                        aria-label={t("home.tryAgain", localeId())}
                        data-start-play
                        onClick={() =>
                          openLab(
                            t("home.newProject", localeId()),
                            "play-first-light",
                            undefined,
                            true,
                          )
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
            onOpenProjectAs={openProjectAs}
            onOpenSupport={() => openHomeDestination("support")}
            onEnterExperience={enterExperience}
          />

          <HomeStatusCenter locale={localeId()} hidden={homeDestination() !== "store"} />

          <div data-home-destination-panel="learn" hidden={homeDestination() !== "learn"}>
            <HomeLearnOverview
              locale={localeId()}
              onOpenClassroom={() => enterExperience("classroom")}
              onOpenPlay={() => enterExperience("play")}
              onOpenStudio={() => enterExperience("studio")}
            />
          </div>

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
