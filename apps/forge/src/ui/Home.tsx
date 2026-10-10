import { tx } from "../i18n";
import { useEffect, useMemo, useState } from "react";
import { G, type Project } from "../model/types";
import { partGeom, propsOf } from "../model/library";
import { partBounds, roundedPath, routeCircuit } from "../model/geometry";
import { PartBody, SvgDefs, rotTransform } from "../render/PartBody";
import { editor, emptyProject, loadProject } from "../state/editor";
import { useStore } from "../state/store";
import { deleteProject, getProgress, listProjects, loadStored, type ProjectMeta } from "../state/storage";
import { CHAPTERS, LEVELS } from "../game/levels";
import { isUnlocked } from "../game/runner";
import { EXAMPLES } from "../game/examples";
import { Engine } from "../sim/engine";
import { Scene3D } from "../view3d/LazyScene3D";
import { I, Logo } from "./icons";
import { startLevel } from "./LevelPanel";
import { useT } from "./useT";
import { LocalePicker } from "./LocalePicker";
import { SavesMenu } from "./Saves";
import { playSeconds } from "./playClock";
import { CloudSave } from "./social";
import { isConfigured } from "../net/api";
import { goToNode, openWorkshop, useResearch } from "./Objectives";
import { researchProgress } from "../game/research";
import { readHub } from "../game/hub";
import { PARTS, TOPICS } from "../course/syllabus";
import { doneCount } from "../course/progress";


export function Home() {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const [projects, setProjects] = useState<ProjectMeta[]>(() => listProjects().filter((p) => !p.levelId));
  const progress = useMemo(() => getProgress(), []);
  const solved = LEVELS.filter((l) => progress[l.id]).length;
  const nextLevel = LEVELS.find((l) => !progress[l.id]);
  const cardsDone = useMemo(() => doneCount(), []);
  const { objectives: objs } = useResearch();
  const next = objs[0];
  const research = researchProgress();
  const hub = useMemo(() => readHub(), []);
  useEffect(() => {
    editor.set({ fromCourse: false });
  }, []);

  // On data-saver connections or low-end devices, skip the 3D download on the home page.
  const lite = useMemo(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string }; deviceMemory?: number };
    return !!nav.connection?.saveData || /(^|-)2g$/.test(nav.connection?.effectiveType ?? "") || (nav.deviceMemory ?? 8) <= 2;
  }, []);
  const demo = useMemo(() => EXAMPLES.find((e) => e.id === "gpu")!.build(), []);
  const demoEngine = useMemo(() => {
    const e = new Engine();
    e.compile(demo, demo.main);
    return e;
  }, [demo]);
  useEffect(() => {
    const iv = setInterval(() => {
      for (let i = 0; i < 3; i++) demoEngine.tick();
    }, 30);
    return () => clearInterval(iv);
  }, [demoEngine]);

  const openFile = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = async () => {
      const f = input.files?.[0];
      if (!f) return;
      try {
        const p = JSON.parse(await f.text()) as Project;
        if (p.circuits && p.main) loadProject({ ...p, id: "p_" + Math.random().toString(36).slice(2, 9), levelId: undefined });
      } catch {
        alert("That file isn't a Forge circuit.");
      }
    };
    input.click();
  };

  return (
    <div className="home">
      <div className="home-inner">
        <section className="title-screen">
          <div className="title-bg" aria-hidden>
            {lite ? <CircuitThumb project={demo} /> : <Scene3D project={demo} circuitId={demo.main} engine={demoEngine} mode="3d" interactive={false} autoRotate zoom={1.9} />}
          </div>
          <div className="title-shade" aria-hidden />
          <nav className="title-top">
            <span className="title-mark">
              <Logo size={22} />
            </span>
            <span className="grow" />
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
            {next && (
              <button className="title-continue" onClick={() => goToNode(next)}>
                <span className="tc-play">▶</span>
                <span className="tc-text">
                  <b>{research.done > 0 ? t("home.continue") : t("home.play")}</b>
                  <small>
                    {next.icon} {tx(next.title, locale)}
                  </small>
                </span>
              </button>
            )}
            <ul className="title-menu">
              <li>
                <button onClick={openWorkshop}>
                  {t("research.workshop")}
                  <em>{hub.total ? hub.total.toLocaleString() : ""}</em>
                </button>
              </li>
              <li>
                <button onClick={() => editor.set({ screen: "research" })}>
                  {t("research.tree")}
                  <em>
                    {research.done}/{research.total}
                  </em>
                </button>
              </li>
              <li>
                <button onClick={() => editor.set({ screen: "course" })}>
                  {t("home.course")}
                  <em>{cardsDone ? `✓ ${cardsDone}` : `${TOPICS.length}`}</em>
                </button>
              </li>
              <li>
                <button onClick={() => document.getElementById("home-campaign")?.scrollIntoView({ behavior: "smooth" })}>
                  {t("home.campaign")}
                  <em>
                    {solved}/{LEVELS.length}
                  </em>
                </button>
              </li>
              <li>
                <button onClick={() => editor.set({ screen: "programs" })}>Program the CPU</button>
              </li>
              <li>
                <button onClick={() => editor.set({ screen: "journey" })}>
                  {t("journey.title")}
                  <em>{playSeconds() >= 60 ? `${Math.floor(playSeconds() / 3600)}h ${Math.floor((playSeconds() % 3600) / 60)}m` : ""}</em>
                </button>
              </li>
              <li>
                <button onClick={() => loadProject(emptyProject())}>{t("home.sandbox")}</button>
              </li>
              <li>
                <button onClick={() => document.getElementById("home-examples")?.scrollIntoView({ behavior: "smooth" })}>{t("home.examples")}</button>
              </li>
            </ul>
          </div>
          <div className="title-foot">
            <span>{t("home.tagline3")}</span>
          </div>
        </section>

        <div className="section-title">
          <h2>{t("home.course")}</h2>
          <span>{t("home.courseSub")}</span>
          <span className="grow" />
          <span className="pill">
            ✓ {cardsDone}
          </span>
        </div>
        <div className="course-strip">
          {PARTS.map((p, pi) => (
            <div key={pi} className="strip-part">
              <h4>
                {pi + 1}. {tx(p, locale)}
              </h4>
              <div className="strip-topics">
                {TOPICS.filter((x) => x.part === pi).map((x) => (
                  <button key={x.id} className="strip-topic" onClick={() => editor.set({ screen: "course", courseTopic: x.id })}>
                    <span className="code">{x.code}</span>
                    {tx(x.title, locale)}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="section-title" id="home-campaign">
          <h2>{t("home.campaign")}</h2>
          <span>{t("home.campaignSub")}</span>
          <span className="grow" />
          <span className="pill">
            {solved}/{LEVELS.length} {t("home.solved")}
          </span>
        </div>
        <div className="chapters">
          {(CHAPTERS[locale] ?? CHAPTERS.en).map((ch, ci) => (
            <div className="chapter-col" key={ch}>
              <h4>{ch}</h4>
              {LEVELS.map((l, i) => ({ l, i }))
                .filter(({ l }) => l.chapter === ci)
                .map(({ l, i }) => {
                  const done = progress[l.id];
                  const unlocked = isUnlocked(i);
                  const isNext = l === nextLevel;
                  return (
                    <button key={l.id} className={`lvl${done ? " solved" : ""}${isNext ? " next" : ""}`} disabled={!unlocked} onClick={() => startLevel(l)}>
                      <span className="n">{done ? <I.check size={13} /> : unlocked ? i + 1 : <I.lock size={12} />}</span>
                      <span className="name">{tx(l.title, locale)}</span>
                      {done && <span className="meta">{done.best}g</span>}
                    </button>
                  );
                })}
            </div>
          ))}
        </div>

        <div className="section-title" id="home-examples">
          <h2>{t("home.examples")}</h2>
        </div>
        <div className="cards">
          {EXAMPLES.map((ex) => (
            <ExampleCard key={ex.id} name={tx(ex.name, locale)} blurb={tx(ex.blurb, locale)} build={ex.build} speed={ex.speed} />
          ))}
        </div>

        <div className="section-title">
          <h2>{t("home.recent")}</h2>
        </div>
        <div className="cards">
          <button className="card new-card" onClick={() => loadProject(emptyProject())}>
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <I.plus size={16} /> {t("home.new")}
            </span>
          </button>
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
      </div>
    </div>
  );
}

function ExampleCard({ name, blurb, build, speed }: { name: string; blurb: string; build: () => Project; speed?: number }) {
  const project = useMemo(build, [build]);
  return (
    <button
      className="card"
      onClick={() => {
        loadProject(build());
        editor.set({ running: true, ...(speed ? { speed } : {}) });
      }}
    >
      <div className="thumb">
        <CircuitThumb project={project} />
      </div>
      <div className="meta">
        <b>{name}</b>
        <span>{blurb}</span>
      </div>
    </button>
  );
}

function RecentCard({ meta, onDelete }: { meta: ProjectMeta; onDelete: () => void }) {
  const t = useT();
  const project = useMemo(() => loadStored(meta.id), [meta.id]);
  if (!project) return null;
  const ago = timeAgo(meta.updatedAt);
  return (
    <div className="card" role="button" tabIndex={0} onClick={() => loadProject(project)} style={{ cursor: "pointer" }}>
      <div className="thumb">
        <CircuitThumb project={project} />
      </div>
      <div className="meta">
        <div className="row-actions">
          <b>{meta.name}</b>
          <button
            className="icon-btn"
            title={t("home.delete")}
            onClick={(e) => {
              e.stopPropagation();
              if (confirm(`${t("home.delete")} “${meta.name}”?`)) onDelete();
            }}
          >
            <I.trash size={14} />
          </button>
        </div>
        <span>
          {meta.parts} parts · {ago}
        </span>
      </div>
    </div>
  );
}

function timeAgo(ts: number) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(ts).toLocaleDateString();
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
  if (!c || !content) return <svg />;
  const pad = 3;
  const vb = `${(content.x0 - pad) * G} ${(content.y0 - pad) * G} ${(content.x1 - content.x0 + pad * 2) * G} ${(content.y1 - content.y0 + pad * 2) * G}`;
  return (
    <svg viewBox={vb} preserveAspectRatio="xMidYMid meet">
      <SvgDefs />
      {[...content.routes.values()].map((pts, i) => (
        <path key={i} d={roundedPath(pts.map((p) => ({ x: p.x * G, y: p.y * G })), 6)} fill="none" stroke="var(--sig-low)" strokeWidth={1.8} />
      ))}
      {c.parts.map((p) => {
        const g = partGeom(p, project);
        const chip = p.kind === "chip" ? project.circuits[String(p.props.circuit)] : undefined;
        return (
          <g key={p.id} transform={`translate(${p.x * G} ${p.y * G})`}>
            <g transform={rotTransform(p.rot, g.w, g.h)}>
              <PartBody part={p} props={propsOf(p)} w={g.w} h={g.h} pins={g.pins} sig={{}} sigKey="" chip={chip ? { name: chip.name, color: chip.color ?? "#7c8cff", glyph: chip.glyph } : undefined} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
