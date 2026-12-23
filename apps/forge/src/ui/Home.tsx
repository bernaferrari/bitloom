import { ProcessorExamples } from "./ProcessorExamples";
import {
  openWorkspaceExample,
  openRV,
  openRVGraphics,
  openStarCatch,
  openJunction,
  openMips,
  openProcessor,
  openGraphics,
} from "../state/starter";
import { LiveBoard } from "./LiveBoard";
import { Destinations } from "./Destinations";
import { tx } from "../i18n";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { PUZZLES } from "../cpu8/puzzles";
import { G, type Project } from "../model/types";
import { partGeom, propsOf } from "../model/library";
import { partBounds, roundedPath, routeCircuit } from "../model/geometry";
import { PartBody, SvgDefs, rotTransform, sigColor } from "../render/PartBody";
import { editor, emptyProject, loadProject } from "../state/editor";
import { useStore } from "../state/store";
import {
  deleteProject,
  getProgress,
  listProjects,
  loadStored,
  saveProject,
  type ProjectMeta,
} from "../state/storage";
import { EXAMPLES, type Example } from "../game/examples";
import { Engine } from "../sim/engine";
import { I } from "./icons";
import { useT } from "./useT";
import { LocalePicker } from "./LocalePicker";
import { ThemeMenu } from "./ThemePicker";
import { SavesMenu } from "./Saves";
import { playSeconds } from "./playClock";
import { CloudSave } from "./social";
import { openForgeFile } from "./share/ShareNotice";
import { isConfigured } from "../net/api";
import { WORKSHOP_ID, goToNode, openWorkshop, useResearch } from "./Objectives";
import { LEVELS } from "../game/levels";
import { researchProgress, type ResearchNode } from "../game/research";
import { nextStep } from "./mapLayout";
import { puzzleCodeOf } from "../game/puzzleOrder";
import { mapText } from "./mapCopy";
import { readHub } from "../game/hub";
import { TOPICS } from "../course/syllabus";
import { readDone } from "../course/progress";
import { readProgramStars } from "../cpu8/progress";
import { firstPixelText } from "../game/firstPixelCopy";
import { firstPixelCompleted, openFirstPixel } from "../state/firstPixelSession";
import { homeText, kindLabel } from "./homeCopy";
import { PathArt, SectionHead, type ArtKind } from "./screenKit";
import type { Locale } from "../i18n";
import "./firstPixel.css";
import "./homeWorkspace.css";

type HomeKey = Parameters<typeof homeText>[1];
const RECENT_LIMIT = 6;

const listCircuits = () =>
  listProjects().filter(
    (p) => !p.levelId && p.id !== WORKSHOP_ID && p.parts > 0 && loadStored(p.id),
  );

export function Home() {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const copy = (key: HomeKey, vars?: Record<string, string | number>) =>
    homeText(locale, key, vars);
  const [projects, setProjects] = useState<ProjectMeta[]>(listCircuits);
  const refresh = () => setProjects(listCircuits());
  const [showAll, setShowAll] = useState(false);
  // The same lesson-step count as Progress, once the course modules load (topics until then).
  const [lessonSteps, setLessonSteps] = useState<{ done: number; total: number } | null>(null);
  useEffect(() => {
    let live = true;
    void import("./Journey")
      .then((m) => m.lessonStepTotals())
      .then((totals) => live && totals.total > 0 && setLessonSteps(totals));
    return () => {
      live = false;
    };
  }, []);
  const topicsStarted = useMemo(
    () => new Set(Object.keys(readDone()).map((key) => key.split("/")[0])).size,
    [],
  );
  const programsSolved = useMemo(
    () => Object.values(readProgramStars()).filter((stars) => stars > 0).length,
    [],
  );
  const { objectives: objs, state: researchState } = useResearch();
  const next: ResearchNode | undefined = nextStep(researchState, objs);
  const research = researchProgress();
  // The same count as Progress: real puzzles, not every step on the map.
  const progress = getProgress();
  const puzzlesDone = LEVELS.filter((level) => progress[level.id]).length;
  const pixelDone = firstPixelCompleted();
  const hub = useMemo(() => readHub(), []);
  const played = playSeconds();
  useEffect(() => {
    editor.set({ fromCourse: false });
  }, []);

  // The first-pixel tour is for newcomers; anyone already playing continues where they are.
  const lesson =
    !pixelDone && research.done === 0
      ? {
          label: firstPixelText(locale, "build"),
          sub: firstPixelText(locale, "entryBlurb"),
          run: openFirstPixel,
        }
      : next
        ? {
            label: copy("continue"),
            sub: `${next.kind === "level" && puzzleCodeOf(next.ref) ? mapText(locale, "puzzleN", { n: puzzleCodeOf(next.ref) }) : kindLabel(locale, next.kind)} · ${tx(next.title, locale)}`,
            run: () => goToNode(next),
          }
        : {
            label: copy("openMap"),
            sub: copy("allSolved"),
            run: () => editor.set({ screen: "research" }),
          };

  const shown = showAll ? projects : projects.slice(0, RECENT_LIMIT);

  const learningAction = (
    <button
      className="cs-home-secondary"
      data-learning-action=""
      onClick={lesson.run}
      aria-label={lesson.run === openFirstPixel ? lesson.label : `${lesson.label} · ${lesson.sub}`}
    >
      <span className="cs-home-primary-text">
        <b>{lesson.label}</b>
        <small>{lesson.sub}</small>
      </span>
      <I.arrowRight size={16} aria-hidden="true" />
    </button>
  );
  const progressAction = (
    <button className="cs-home-stats" onClick={() => editor.set({ screen: "journey" })}>
      <span>{copy("puzzlesSolved", { done: puzzlesDone, total: LEVELS.length })}</span>
      {played >= 60 && (
        <>
          <span aria-hidden="true">·</span>
          <span>{copy("played", { time: formatPlayTime(played) })}</span>
        </>
      )}
      <span className="cs-home-stats-link">
        {copy("seeProgress")}
        <I.chevron size={13} aria-hidden="true" />
      </span>
    </button>
  );
  const exampleSection = useRef<HTMLElement>(null);
  const examples = (
    <section
      ref={exampleSection}
      data-home-section="examples"
      aria-labelledby="home-examples-title"
    >
      <div id="home-examples">
        <SectionHead
          id="home-examples-title"
          title={t("home.examples")}
          sub={copy("examplesSub")}
        />
      </div>
      <div className="cs-home-cards">
        {EXAMPLES.map((ex) => (
          <ExampleCard
            key={ex.id}
            name={tx(ex.name, locale)}
            blurb={tx(ex.blurb, locale)}
            example={ex}
          />
        ))}
      </div>
      <ProcessorExamples />
      <div data-machine-links="">
        <button className="cs-home-textlink" onClick={openMips}>
          <I.chip size={16} />
          Mini MIPS
        </button>
        <button className="cs-home-textlink" onClick={() => openRV()}>
          <I.layers size={16} />
          RISC-V cache lab
        </button>
        <button className="cs-home-textlink" onClick={() => openRVGraphics()}>
          <I.chip size={16} />
          RISC-V + GPU
        </button>
        <button className="cs-home-textlink" onClick={() => openJunction()}>
          <I.route size={16} />
          20 states
        </button>
        <button className="cs-home-textlink" onClick={openProcessor}>
          <I.chip size={16} />
          Mini-Beta CPU
        </button>
        <button className="cs-home-textlink" onClick={openGraphics}>
          <I.layers size={16} />
          GPU
        </button>
        <button className="cs-home-textlink" onClick={openStarCatch}>
          <I.play size={16} />
          Star Catch
        </button>
      </div>
    </section>
  );

  return (
    <div className="home cs-home-workspace" data-library={projects.length > 0 || undefined}>
      <div className="cs-home-inner">
        <header className="cs-home-top">
          <span className="cs-home-brand">
            <img src="./icon.svg" alt="" width={28} height={28} />
            <span>Bitloom</span>
          </span>
          <span className="cs-home-spacer" />
          <Destinations />
          <span className="cs-home-spacer" />
          <button
            className="cs-home-toplink"
            aria-label={copy("help")}
            onClick={() => editor.set({ screen: "help" })}
          >
            <I.help size={15} aria-hidden="true" /> <span>{copy("help")}</span>
          </button>
          <button className="cs-home-toplink" aria-label={t("home.import")} onClick={openForgeFile}>
            <I.upload size={15} aria-hidden="true" /> <span>{t("home.import")}</span>
          </button>
          <SavesMenu consoleMode />
          {isConfigured() && <CloudSave />}
          <LocalePicker compact />
          <ThemeMenu />
        </header>

        {projects.length > 0 && (
          <section className="cs-home-recents" aria-labelledby="home-recent-title">
            <header data-library-heading="">
              <div>
                <h1 id="home-recent-title">{t("home.recent")}</h1>
                <p>{copy("recentSub")}</p>
              </div>
              {projects.length > RECENT_LIMIT && (
                <button className="cs-home-textlink" onClick={() => setShowAll(!showAll)}>
                  {showAll ? copy("showFewer") : copy("showAll", { n: projects.length })}
                </button>
              )}
              <button
                type="button"
                className="btn primary"
                onClick={() => loadProject(emptyProject())}
              >
                <I.plus size={16} aria-hidden="true" /> {copy("new")}
              </button>
            </header>
            <div className="cs-home-cards">
              {shown.map((m, i) => (
                <RecentCard key={m.id} meta={m} latest={i === 0} onChange={refresh} />
              ))}
            </div>
          </section>
        )}

        {projects.length === 0 && (
          <section className="cs-home-hero" aria-labelledby="home-hero-title">
            <div className="cs-home-hero-copy">
              <p className="cs-home-eyebrow">{copy("eyebrow")}</p>
              <h1 id="home-hero-title" className="cs-home-title">
                {copy("heroTitle")}
              </h1>
              <p className="cs-home-sub">{copy("heroSub")}</p>
              <div className="cs-home-start-actions">
                <button className="cs-home-primary" onClick={() => loadProject(emptyProject())}>
                  <I.plus size={17} aria-hidden="true" /> {copy("new")}
                </button>
                <button
                  className="cs-home-secondary"
                  onClick={() => {
                    const first = exampleSection.current?.querySelector("button");
                    first?.focus({ preventScroll: true });
                    exampleSection.current?.scrollIntoView({ block: "start" });
                  }}
                >
                  <I.layers size={16} aria-hidden="true" /> {t("home.examples")}
                </button>
              </div>
              <button type="button" className="cs-home-textlink" onClick={openForgeFile}>
                <I.upload size={15} aria-hidden="true" /> {copy("openLogisim")}
              </button>
            </div>
            <LiveBoard locale={locale} />
          </section>
        )}

        {examples}

        <section className="cs-home-paths" aria-labelledby="home-paths-title">
          <SectionHead id="home-paths-title" title={copy("pathsTitle")} sub={copy("pathsSub")} />
          <div data-library-learning="">
            {learningAction}
            {puzzlesDone > 0 && progressAction}
          </div>
          <div className="cs-home-path-grid">
            <PathCard
              art="map"
              title={copy("playTitle")}
              blurb={copy("playBlurb")}
              meta={copy("playProgress", { done: puzzlesDone, total: LEVELS.length })}
              progress={LEVELS.length ? puzzlesDone / LEVELS.length : 0}
              onOpen={() => editor.set({ screen: "research" })}
            />
            <PathCard
              art="course"
              title={copy("learnTitle")}
              blurb={copy("learnBlurb")}
              meta={
                lessonSteps
                  ? copy("learnSteps", lessonSteps)
                  : copy("learnProgress", {
                      done: Math.min(topicsStarted, TOPICS.length),
                      total: TOPICS.length,
                    })
              }
              progress={
                lessonSteps
                  ? lessonSteps.done / Math.max(1, lessonSteps.total)
                  : Math.min(topicsStarted, TOPICS.length) / TOPICS.length
              }
              onOpen={() => editor.set({ screen: "course" })}
            />
            <PathCard
              art="workshop"
              title={t("research.workshop")}
              blurb={copy("workshopBlurb")}
              meta={
                hub.total
                  ? copy("workshopProgress", { n: hub.total.toLocaleString(locale) })
                  : copy("workshopEmpty")
              }
              lit={hub.total > 0}
              onOpen={openWorkshop}
            />
            <PathCard
              art="cpu"
              title={copy("program")}
              blurb={copy("cpuBlurb")}
              meta={copy("cpuProgress", { done: programsSolved, total: PUZZLES.length })}
              progress={programsSolved / PUZZLES.length}
              onOpen={() => editor.set({ screen: "programs" })}
            />
          </div>
          {pixelDone && (
            <button className="cs-home-textlink" onClick={openFirstPixel}>
              <I.arrowRight size={14} aria-hidden="true" /> {copy("revisit")}
            </button>
          )}
        </section>

        <footer className="cs-home-foot">
          <span className="cs-home-foot-line">{copy("footLine")}</span>
          <span className="cs-home-spacer" />
          <button className="cs-home-textlink" onClick={() => editor.set({ screen: "teach" })}>
            {copy("teachTitle")}
          </button>
          <button className="cs-home-textlink" onClick={() => editor.set({ screen: "help" })}>
            {copy("help")}
          </button>
          <span className="cs-home-foot-free">{copy("footFree")}</span>
        </footer>
      </div>
    </div>
  );
}

function PathCard({
  art,
  title,
  blurb,
  meta,
  progress,
  lit,
  onOpen,
}: {
  art: ArtKind;
  title: string;
  blurb: string;
  meta: string;
  progress?: number;
  /** Lit without a meter: the Workshop has made something. */
  lit?: boolean;
  onOpen: () => void;
}) {
  return (
    <button className="cs-kit-card cs-home-path-card" onClick={onOpen}>
      <span className="cs-kit-card-art cs-home-path-art">
        <PathArt kind={art} ratio={progress ?? (lit ? 1 : 0)} />
      </span>
      <span className="cs-kit-card-body">
        <b className="cs-kit-card-title">{title}</b>
        <span className="cs-kit-card-text">{blurb}</span>
        <span className="cs-kit-card-meta">
          {progress !== undefined && (
            <progress className="cs-kit-meter" max={1} value={progress} aria-hidden="true" />
          )}
          <span>{meta}</span>
        </span>
      </span>
    </button>
  );
}

/* ---------- Cards ---------- */

function ExampleCard({ name, blurb, example }: { name: string; blurb: string; example: Example }) {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const descriptionId = useId();
  const project = useMemo(() => example.build(locale, false), [example, locale]);
  const count = project.circuits[project.main]?.parts.length ?? 0;
  const summary = homeText(locale, count === 1 ? "onePart" : "parts", {
    n: count.toLocaleString(locale),
  });
  return (
    <button
      className="cs-kit-card cs-home-card"
      aria-label={`${t("home.open")} ${name}`}
      aria-describedby={descriptionId}
      onClick={() => openWorkspaceExample(example)}
    >
      <div className="cs-kit-card-art cs-home-thumb">
        <CircuitThumb project={project} />
        <span className="cs-home-run" aria-hidden="true">
          <I.play size={10} />
        </span>
      </div>
      <div className="cs-kit-card-body">
        <b className="cs-kit-card-title">{name}</b>
        <span className="cs-kit-card-text" id={descriptionId}>
          {blurb}
        </span>
        <span className="cs-home-card-meta mono">{summary}</span>
      </div>
    </button>
  );
}

function RecentCard({
  meta,
  latest,
  onChange,
}: {
  meta: ProjectMeta;
  latest: boolean;
  onChange: () => void;
}) {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const descriptionId = useId();
  const project = useMemo(() => loadStored(meta.id), [meta.id]);
  const [menu, setMenu] = useState<"closed" | "open" | "confirm">("closed");
  const [renaming, setRenaming] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (menu === "closed") return;
    const close = (e: PointerEvent | KeyboardEvent) => {
      if (
        e instanceof KeyboardEvent
          ? e.key === "Escape"
          : !menuRef.current?.contains(e.target as Node)
      )
        setMenu("closed");
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", close);
    };
  }, [menu]);
  if (!project) return null;
  const ago = timeAgo(meta.updatedAt, locale);
  const openLabel = latest
    ? homeText(locale, "resumeNamed", { name: meta.name })
    : `${t("home.open")} ${meta.name}`;
  const rename = (name: string) => {
    setRenaming(false);
    const clean = name.trim();
    if (!clean || clean === meta.name) return;
    saveProject({ ...project, name: clean });
    onChange();
  };
  const duplicate = () => {
    setMenu("closed");
    saveProject({
      ...structuredClone(project),
      id: "p_" + Math.random().toString(36).slice(2, 9),
      name: homeText(locale, "copyName", { name: meta.name }),
      updatedAt: Date.now(),
    });
    onChange();
  };
  return (
    <div className="cs-kit-card cs-home-card cs-home-recent" data-interactive>
      <button
        className="cs-home-card-open"
        aria-label={openLabel}
        aria-describedby={descriptionId}
        onClick={() => loadProject(project)}
      >
        <div className="cs-kit-card-art cs-home-thumb">
          <CircuitThumb project={project} />
        </div>
      </button>
      <div className="cs-kit-card-body cs-home-recent-body">
        {renaming ? (
          <input
            className="cs-home-rename"
            defaultValue={meta.name}
            aria-label={homeText(locale, "rename")}
            autoFocus
            onFocus={(e) => e.currentTarget.select()}
            onBlur={(e) => rename(e.currentTarget.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Enter") rename(e.currentTarget.value);
              if (e.key === "Escape") setRenaming(false);
            }}
          />
        ) : (
          <b className="cs-kit-card-title">{meta.name}</b>
        )}
        <span className="cs-home-card-meta mono" id={descriptionId}>
          {homeText(locale, meta.parts === 1 ? "onePart" : "parts", { n: meta.parts })} · {ago}
        </span>
      </div>
      <div className="cs-home-card-menu" ref={menuRef}>
        <button
          className="cs-home-card-more"
          aria-label={homeText(locale, "moreFor", { name: meta.name })}
          aria-haspopup="menu"
          aria-expanded={menu !== "closed"}
          onClick={() => setMenu(menu === "closed" ? "open" : "closed")}
        >
          <I.more size={16} />
        </button>
        {menu === "open" && (
          <div className="cs-home-menu" role="menu">
            <button
              role="menuitem"
              onClick={() => {
                setMenu("closed");
                setRenaming(true);
              }}
            >
              <I.edit size={15} /> {homeText(locale, "rename")}
            </button>
            <button role="menuitem" onClick={duplicate}>
              <I.copy size={15} /> {homeText(locale, "duplicate")}
            </button>
            <button
              role="menuitem"
              className="cs-home-menu-danger"
              onClick={() => setMenu("confirm")}
            >
              <I.trash size={15} /> {t("home.delete")}
            </button>
          </div>
        )}
        {menu === "confirm" && (
          <div
            className="cs-home-menu"
            role="alertdialog"
            aria-label={homeText(locale, "deleteAsk", { name: meta.name })}
          >
            <p>{homeText(locale, "deleteAsk", { name: meta.name })}</p>
            <div className="cs-home-menu-row">
              <button onClick={() => setMenu("closed")}>{homeText(locale, "cancel")}</button>
              <button
                className="cs-home-menu-danger"
                aria-label={`${t("home.delete")} ${meta.name}`}
                onClick={() => {
                  setMenu("closed");
                  deleteProject(meta.id);
                  onChange();
                }}
              >
                {t("home.delete")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function formatPlayTime(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function timeAgo(ts: number, locale: Locale) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return homeText(locale, "justNow");
  if (s < 3600) return homeText(locale, "minutesAgo", { n: Math.floor(s / 60) });
  if (s < 86400) return homeText(locale, "hoursAgo", { n: Math.floor(s / 3600) });
  return new Date(ts).toLocaleDateString(locale);
}

/** Settled values of a circuit at rest, read once: what you would see the moment you open it. */
function restingSignals(project: Project) {
  const c = project.circuits[project.main]!;
  const sigs = new Map<
    string,
    { sig: Record<string, { v: number; u: number; w: number }>; key: string }
  >();
  // A very large board is drawn without values rather than simulated for a thumbnail.
  if (c.parts.length > 400) return sigs;
  try {
    const engine = new Engine();
    engine.compile(project, project.main);
    for (const p of c.parts) {
      const sig: Record<string, { v: number; u: number; w: number }> = {};
      let key = "";
      for (const pin of partGeom(p, project).pins) {
        const val = engine.value(
          engine.netAt(p.id, pin.id, pin.dir === "out" ? "out" : "in"),
          pin.width,
        );
        sig[pin.id] = { v: val.v, u: val.u, w: pin.width };
        key += `${pin.id}${val.v}.${val.u};`;
      }
      sigs.set(p.id, { sig, key });
    }
  } catch {
    sigs.clear();
  }
  return sigs;
}

/** A small static picture of the board itself: the real parts, wires and values at rest. */
export function CircuitThumb({ project }: { project: Project }) {
  const picture = useRef<SVGSVGElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "256px" },
    );
    if (picture.current) observer.observe(picture.current);
    return () => observer.disconnect();
  }, []);
  const c = project.circuits[project.main];
  const content = useMemo(() => {
    if (!near || !c || !c.parts.length) return null;
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    for (const p of c.parts) {
      const b = partBounds(p, project);
      x0 = Math.min(x0, b.x);
      y0 = Math.min(y0, b.y);
      x1 = Math.max(x1, b.x + b.w);
      y1 = Math.max(y1, b.y + b.h);
    }
    const routes = routeCircuit(c, project);
    return { x0, y0, x1, y1, routes, sigs: restingSignals(project) };
  }, [c, project, near]);
  if (!c || !content)
    return (
      <svg
        ref={picture}
        className="cs-clear-board cs-home-thumb-svg"
        aria-hidden="true"
        focusable="false"
      />
    );
  const pad = 1.5;
  const vb = `${(content.x0 - pad) * G} ${(content.y0 - pad) * G} ${(content.x1 - content.x0 + pad * 2) * G} ${(content.y1 - content.y0 + pad * 2) * G}`;
  return (
    <svg
      ref={picture}
      className="cs-clear-board cs-home-thumb-svg"
      viewBox={vb}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <SvgDefs />
      {c.wires.map((w) => {
        const pts = content.routes.get(w.id);
        if (!pts) return null;
        const on = content.sigs.get(w.from.part)?.sig[w.from.pin];
        return (
          <path
            key={w.id}
            d={roundedPath(
              pts.map((p) => ({ x: p.x * G, y: p.y * G })),
              6,
            )}
            fill="none"
            stroke={on ? sigColor(on) : "var(--sig-low)"}
            strokeWidth={on && on.w > 1 ? 2.4 : 1.5}
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
      {c.parts.map((p) => {
        const g = partGeom(p, project);
        const chip = p.kind === "chip" ? project.circuits[String(p.props.circuit)] : undefined;
        const live = content.sigs.get(p.id);
        return (
          <g key={p.id} transform={`translate(${p.x * G} ${p.y * G})`}>
            <g transform={rotTransform(p.rot, g.w, g.h)}>
              <PartBody
                part={p}
                props={propsOf(p)}
                w={g.w}
                h={g.h}
                pins={g.pins}
                sig={live?.sig ?? {}}
                sigKey={live?.key ?? ""}
                preview
                chip={
                  chip
                    ? { name: chip.name, color: chip.color ?? "#7c8cff", glyph: chip.glyph }
                    : undefined
                }
              />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
