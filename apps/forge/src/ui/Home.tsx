import { tx } from "../i18n";
import { useEffect, useId, useMemo, useState } from "react";
import { G, type Project, type ViewMode } from "../model/types";
import { partGeom, propsOf } from "../model/library";
import { partBounds, roundedPath, routeCircuit } from "../model/geometry";
import { PartBody, SvgDefs, rotTransform } from "../render/PartBody";
import { editor, emptyProject, loadProject } from "../state/editor";
import { useStore } from "../state/store";
import { deleteProject, listProjects, loadStored, type ProjectMeta } from "../state/storage";
import { EXAMPLES } from "../game/examples";
import { Engine } from "../sim/engine";
import { Scene3D } from "../view3d/LazyScene3D";
import { I, Logo } from "./icons";
import { useT } from "./useT";
import { LocalePicker } from "./LocalePicker";
import { SavesMenu } from "./Saves";
import { playSeconds } from "./playClock";
import { CloudSave } from "./social";
import { isConfigured } from "../net/api";
import { goToNode, openWorkshop, useResearch } from "./Objectives";
import { NODES, researchProgress } from "../game/research";
import { readHub } from "../game/hub";
import { TOPICS } from "../course/syllabus";
import { doneCount } from "../course/progress";
import { useHomeShowcase } from "./homeShowcase";
import { firstPixelText } from "../game/firstPixelCopy";
import { firstPixelCompleted, openFirstPixel } from "../state/firstPixelSession";
import { homeText } from "./homeCopy";
import "./firstPixel.css";
import "./homeWorkspace.css";

export function Home() {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const [projects, setProjects] = useState<ProjectMeta[]>(() =>
    listProjects().filter((p) => !p.levelId),
  );
  const resumeProject = useMemo(() => {
    for (const meta of projects) {
      const project = loadStored(meta.id);
      if (project) return project;
    }
    return null;
  }, [projects]);
  const [reducedMotion, setReducedMotion] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const cardsDone = useMemo(() => doneCount(), []);
  const { objectives: objs, state: researchState } = useResearch();
  const inWorkshop = useStore(editor, (s) => !!s.project.workshop);
  // Continue a learning journey before offering the separate production mode.
  const next =
    (!inWorkshop &&
      NODES.find((node) => node.kind === "level" && researchState.get(node.id) === "available")) ||
    objs[0];
  const research = researchProgress();
  const pixelDone = firstPixelCompleted();
  const homeCopy = (key: Parameters<typeof homeText>[1], vars?: Record<string, string | number>) =>
    homeText(locale, key, vars);
  const hub = useMemo(() => readHub(), []);
  useEffect(() => {
    editor.set({ fromCourse: false });
  }, []);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  // On data-saver connections or low-end devices, skip the 3D download on the home page.
  const lite = useMemo(() => {
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
      deviceMemory?: number;
    };
    return (
      !!nav.connection?.saveData ||
      /(^|-)2g$/.test(nav.connection?.effectiveType ?? "") ||
      (nav.deviceMemory ?? 8) <= 2
    );
  }, []);
  const { heroRef, ready: showcaseReady } = useHomeShowcase(!lite && !reducedMotion);
  const demo = useMemo(() => EXAMPLES.find((e) => e.id === "gpu")!.build(), []);
  const demoEngine = useMemo(() => {
    const e = new Engine();
    e.compile(demo, demo.main);
    return e;
  }, [demo]);
  useEffect(() => {
    if (!showcaseReady || reducedMotion) return;
    const iv = setInterval(() => {
      for (let i = 0; i < 3; i++) demoEngine.tick();
    }, 30);
    return () => clearInterval(iv);
  }, [demoEngine, showcaseReady, reducedMotion]);

  const openFile = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = async () => {
      const f = input.files?.[0];
      if (!f) return;
      try {
        const p = JSON.parse(await f.text()) as Project;
        if (p.circuits && p.main)
          loadProject({
            ...p,
            id: "p_" + Math.random().toString(36).slice(2, 9),
            levelId: undefined,
          });
      } catch {
        alert("That file isn't a Forge circuit.");
      }
    };
    input.click();
  };

  return (
    <div className="home cs-home-workspace">
      <div className="home-inner">
        <section className="title-screen" ref={heroRef}>
          <div className="title-bg" aria-hidden>
            {!showcaseReady ? (
              <CircuitThumb project={demo} />
            ) : (
              <Scene3D
                key={reducedMotion ? "still" : "live"}
                project={demo}
                circuitId={demo.main}
                engine={demoEngine}
                mode="3d"
                interactive={false}
                autoRotate={!reducedMotion}
                zoom={1.9}
              />
            )}
          </div>
          <div className="title-shade" aria-hidden />
          <nav className="title-top">
            <span className="title-mark">
              <Logo size={22} />
            </span>
            <span className="forge-grow" />
            <button className="title-link" onClick={openFile}>
              <I.upload size={13} /> {t("home.import")}
            </button>
            <SavesMenu />
            {isConfigured() && <CloudSave />}
            <LocalePicker />
          </nav>
          <div className="title-col">
            <h1 className="title-word">FORGE</h1>
            <p className="title-tag">{t("home.tagline2")}</p>
            <div className="cs-home-start-actions">
              {resumeProject ? (
                <button
                  className="title-continue"
                  onClick={() => loadProject(resumeProject)}
                  aria-label={homeCopy("resumeNamed", { name: resumeProject.name })}
                >
                  <span className="tc-play" aria-hidden="true">
                    ▶
                  </span>
                  <span className="tc-text">
                    <b>{homeCopy("resume")}</b>
                    <small>{resumeProject.name}</small>
                  </span>
                </button>
              ) : !pixelDone || !next ? (
                <>
                  <button
                    className="title-continue"
                    onClick={openFirstPixel}
                    aria-label={firstPixelText(locale, "build")}
                  >
                    <span className="tc-play" aria-hidden="true">
                      ▶
                    </span>
                    <span className="tc-text">
                      <b>{firstPixelText(locale, "build")}</b>
                      <small>{firstPixelText(locale, "entryBlurb")}</small>
                    </span>
                  </button>
                </>
              ) : (
                next && (
                  <button className="title-continue" onClick={() => goToNode(next)}>
                    <span className="tc-play" aria-hidden="true">
                      ▶
                    </span>
                    <span className="tc-text">
                      <b>{homeCopy("continueLearning")}</b>
                      <small>
                        {next.icon} {tx(next.title, locale)}
                      </small>
                    </span>
                  </button>
                )
              )}
              <button className="btn cs-home-new" onClick={() => loadProject(emptyProject())}>
                <I.plus size={17} aria-hidden="true" /> {homeCopy("new")}
              </button>
            </div>
            {resumeProject ? (
              <button
                className="cs-home-learn"
                onClick={() => (pixelDone && next ? goToNode(next) : openFirstPixel())}
              >
                <I.sparkle size={15} aria-hidden="true" />
                {pixelDone && next ? homeCopy("continueLearning") : homeCopy("learn")}
                <I.chevron size={14} aria-hidden="true" />
              </button>
            ) : (
              !pixelDone && (
                <ol
                  className="cs-home-path"
                  aria-label={firstPixelText(locale, "firstDiscoveries")}
                >
                  <li>{firstPixelText(locale, "signal")}</li>
                  <li>{firstPixelText(locale, "circuit")}</li>
                  <li>{firstPixelText(locale, "pixel")}</li>
                </ol>
              )
            )}
            <details className="cs-home-more">
              <summary>{homeCopy("more")}</summary>
              <ul className="title-menu">
                {!pixelDone && next && (
                  <li>
                    <button onClick={() => goToNode(next)}>
                      <span>
                        {research.done > 0 ? t("home.continue") : t("home.play")} ·{" "}
                        {tx(next.title, locale)}
                      </span>
                    </button>
                  </li>
                )}
                <li>
                  <button onClick={() => editor.set({ screen: "research" })}>
                    {t("research.tree")}
                    <em>
                      {research.done}/{research.total}
                    </em>
                  </button>
                </li>
                <li>
                  <button onClick={openWorkshop}>
                    {t("research.workshop")}
                    <em>{hub.total ? hub.total.toLocaleString() : ""}</em>
                  </button>
                </li>
                <li>
                  <button onClick={() => editor.set({ screen: "course" })}>
                    {t("home.course")}
                    <em>{cardsDone ? `✓ ${cardsDone}` : TOPICS.length}</em>
                  </button>
                </li>
                <li>
                  <button onClick={() => editor.set({ screen: "programs" })}>
                    {homeCopy("program")}
                  </button>
                </li>
                <li>
                  <button onClick={() => editor.set({ screen: "journey" })}>
                    {t("journey.title")}
                    <em>
                      {playSeconds() >= 60
                        ? `${Math.floor(playSeconds() / 3600)}h ${Math.floor((playSeconds() % 3600) / 60)}m`
                        : ""}
                    </em>
                  </button>
                </li>
                {pixelDone && (
                  <li>
                    <button onClick={openFirstPixel}>{homeCopy("revisit")}</button>
                  </li>
                )}
              </ul>
            </details>
          </div>
        </section>

        {resumeProject && (
          <section className="cs-home-recents" aria-labelledby="home-recent-title">
            <div className="section-title">
              <h2 id="home-recent-title">{t("home.recent")}</h2>
            </div>
            <div className="cards">
              {projects.map((m) => (
                <RecentCard
                  key={m.id}
                  meta={m}
                  onDelete={() => {
                    deleteProject(m.id);
                    setProjects(listProjects().filter((p) => !p.levelId));
                  }}
                />
              ))}
            </div>
          </section>
        )}

        <section data-home-section="examples" aria-labelledby="home-examples-title">
          <div className="section-title" id="home-examples">
            <h2 id="home-examples-title">{t("home.examples")}</h2>
          </div>
          <div className="cards">
            {EXAMPLES.map((ex) => (
              <ExampleCard
                key={ex.id}
                name={tx(ex.name, locale)}
                blurb={tx(ex.blurb, locale)}
                build={ex.build}
                speed={ex.speed}
                initialView={ex.initialView}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function ExampleCard({
  name,
  blurb,
  build,
  speed,
  initialView,
}: {
  name: string;
  blurb: string;
  build: () => Project;
  speed?: number;
  initialView?: ViewMode;
}) {
  const t = useT();
  const descriptionId = useId();
  const project = useMemo(build, [build]);
  return (
    <button
      className="card"
      aria-label={`${t("home.open")} ${name}`}
      aria-describedby={descriptionId}
      onClick={() => {
        loadProject(build(), { view: initialView });
        editor.set({ running: true, ...(speed ? { speed } : {}) });
      }}
    >
      <div className="thumb">
        <CircuitThumb project={project} />
      </div>
      <div className="meta">
        <b>{name}</b>
        <span id={descriptionId}>{blurb}</span>
      </div>
    </button>
  );
}

function RecentCard({ meta, onDelete }: { meta: ProjectMeta; onDelete: () => void }) {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const descriptionId = useId();
  const project = useMemo(() => loadStored(meta.id), [meta.id]);
  if (!project) return null;
  const ago = timeAgo(meta.updatedAt, locale);
  return (
    <div className="card recent-card">
      <button
        className="card-open"
        aria-label={`${t("home.open")} ${meta.name}`}
        aria-describedby={descriptionId}
        onClick={() => loadProject(project)}
      >
        <div className="thumb">
          <CircuitThumb project={project} />
        </div>
        <div className="meta">
          <b>{meta.name}</b>
          <span id={descriptionId}>
            {homeText(locale, meta.parts === 1 ? "onePart" : "parts", { n: meta.parts })} · {ago}
          </span>
        </div>
      </button>
      <button
        className="icon-btn card-delete"
        title={`${t("home.delete")} ${meta.name}`}
        aria-label={`${t("home.delete")} ${meta.name}`}
        onClick={() => {
          if (confirm(`${t("home.delete")} “${meta.name}”?`)) onDelete();
        }}
      >
        <I.trash size={14} />
      </button>
    </div>
  );
}

function timeAgo(ts: number, locale: Parameters<typeof homeText>[0]) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return homeText(locale, "justNow");
  if (s < 3600) return homeText(locale, "minutesAgo", { n: Math.floor(s / 60) });
  if (s < 86400) return homeText(locale, "hoursAgo", { n: Math.floor(s / 3600) });
  return new Date(ts).toLocaleDateString(locale);
}

export function CircuitThumb({ project }: { project: Project }) {
  const c = project.circuits[project.main];
  const content = useMemo(() => {
    if (!c || !c.parts.length) return null;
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
    return { x0, y0, x1, y1, routes };
  }, [c, project]);
  if (!c || !content) return <svg aria-hidden="true" focusable="false" />;
  const pad = 3;
  const vb = `${(content.x0 - pad) * G} ${(content.y0 - pad) * G} ${(content.x1 - content.x0 + pad * 2) * G} ${(content.y1 - content.y0 + pad * 2) * G}`;
  return (
    <svg viewBox={vb} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <SvgDefs />
      {[...content.routes.values()].map((pts, i) => (
        <path
          key={i}
          d={roundedPath(
            pts.map((p) => ({ x: p.x * G, y: p.y * G })),
            6,
          )}
          fill="none"
          stroke="var(--sig-low)"
          strokeWidth={1.8}
        />
      ))}
      {c.parts.map((p) => {
        const g = partGeom(p, project);
        const chip = p.kind === "chip" ? project.circuits[String(p.props.circuit)] : undefined;
        return (
          <g key={p.id} transform={`translate(${p.x * G} ${p.y * G})`}>
            <g transform={rotTransform(p.rot, g.w, g.h)}>
              <PartBody
                part={p}
                props={propsOf(p)}
                w={g.w}
                h={g.h}
                pins={g.pins}
                sig={{}}
                sigKey=""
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
