import { tx } from "../i18n";
import { useEffect, useId, useMemo, useReducer, useRef, useState } from "react";
import { PUZZLES } from "../cpu8/puzzles";
import { G, type Project, type ViewMode } from "../model/types";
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
  openWithoutSaving,
  saveProject,
  type ProjectMeta,
} from "../state/storage";
import { EXAMPLES } from "../game/examples";
import { Engine } from "../sim/engine";
import { I, Logo } from "./icons";
import { useT } from "./useT";
import { LocalePicker } from "./LocalePicker";
import { SavesMenu } from "./Saves";
import { playSeconds } from "./playClock";
import { CloudSave } from "./social";
import { isConfigured } from "../net/api";
import { WORKSHOP_ID, goToNode, openWorkshop, useResearch } from "./Objectives";
import { LEVELS } from "../game/levels";
import { researchProgress, type ResearchNode } from "../game/research";
import { nextStep, puzzleNumber } from "./mapLayout";
import { mapText } from "./mapCopy";
import { readHub } from "../game/hub";
import { TOPICS } from "../course/syllabus";
import { readDone } from "../course/progress";
import { readProgramStars } from "../cpu8/progress";
import { firstPixelText } from "../game/firstPixelCopy";
import { firstPixelCompleted, openFirstPixel } from "../state/firstPixelSession";
import { homeText, kindLabel } from "./homeCopy";
import { Glyph, PathArt, SectionHead, type ArtKind } from "./screenKit";
import type { Locale } from "../i18n";
import "./firstPixel.css";
import "./homeWorkspace.css";

type HomeKey = Parameters<typeof homeText>[1];
const RECENT_LIMIT = 6;

const listCircuits = () =>
  listProjects().filter((p) => !p.levelId && p.id !== WORKSHOP_ID && p.parts > 0 && loadStored(p.id));

export function Home() {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const copy = (key: HomeKey, vars?: Record<string, string | number>) => homeText(locale, key, vars);
  const [projects, setProjects] = useState<ProjectMeta[]>(listCircuits);
  const refresh = () => setProjects(listCircuits());
  const [showAll, setShowAll] = useState(false);
  // The same lesson-step count as Progress, once the course modules load (topics until then).
  const [lessonSteps, setLessonSteps] = useState<{ done: number; total: number } | null>(null);
  useEffect(() => {
    let live = true;
    void import("./Journey").then((m) => m.lessonStepTotals()).then((totals) => live && totals.total > 0 && setLessonSteps(totals));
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
  // Continue a learning journey before offering the separate production mode.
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
        alert(copy("notACircuit"));
      }
    };
    input.click();
  };

  // The first-pixel tour is for newcomers; anyone already playing continues where they are.
  const primary = !pixelDone && research.done === 0
    ? {
        label: copy("startHere"),
        sub: firstPixelText(locale, "build"),
        run: openFirstPixel,
      }
    : next
      ? {
          label: copy("continue"),
          sub: `${puzzleNumber(next) ? mapText(locale, "puzzleN", { n: puzzleNumber(next) }) : kindLabel(locale, next.kind)} · ${tx(next.title, locale)}`,
          run: () => goToNode(next),
        }
      : { label: copy("openMap"), sub: copy("allSolved"), run: () => editor.set({ screen: "research" }) };

  const shown = showAll ? projects : projects.slice(0, RECENT_LIMIT);

  return (
    <div className="home cs-home-workspace">
      <div className="cs-home-inner">
        <nav className="cs-home-top" aria-label="Forge">
          <span className="cs-home-brand">
            <Logo size={28} />
            <span>Forge</span>
          </span>
          <span className="cs-home-spacer" />
          <button className="cs-home-toplink" onClick={openFile}>
            <I.upload size={15} /> <span>{t("home.import")}</span>
          </button>
          <SavesMenu />
          {isConfigured() && <CloudSave />}
          <LocalePicker compact />
        </nav>

        <section className="cs-home-hero" aria-labelledby="home-hero-title">
          <div className="cs-home-hero-copy">
            <p className="cs-home-eyebrow">{copy("eyebrow")}</p>
            <h1 id="home-hero-title" className="cs-home-title">
              {copy("heroTitle")}
            </h1>
            <p className="cs-home-sub">{copy("heroSub")}</p>
            <div className="cs-home-start-actions">
              <button
                className="cs-home-primary"
                onClick={primary.run}
                aria-label={`${primary.label}: ${primary.sub}`}
              >
                <span className="cs-home-primary-icon" aria-hidden="true">
                  <I.play size={18} />
                </span>
                <span className="cs-home-primary-text">
                  <b>{primary.label}</b>
                  <small>{primary.sub}</small>
                </span>
              </button>
              <button className="cs-home-secondary" onClick={() => loadProject(emptyProject())}>
                <I.plus size={17} aria-hidden="true" /> {copy("new")}
              </button>
            </div>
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
          </div>
          <LiveBoard locale={locale} />
        </section>

        <section className="cs-home-paths" aria-labelledby="home-paths-title">
          <SectionHead
            id="home-paths-title"
            glyph={<Glyph kind="nodes" lit={puzzlesDone > 0} />}
            title={copy("pathsTitle")}
            sub={copy("pathsSub")}
          />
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
                  : copy("learnProgress", { done: Math.min(topicsStarted, TOPICS.length), total: TOPICS.length })
              }
              progress={lessonSteps ? lessonSteps.done / Math.max(1, lessonSteps.total) : Math.min(topicsStarted, TOPICS.length) / TOPICS.length}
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
              <I.sparkle size={14} aria-hidden="true" /> {copy("revisit")}
            </button>
          )}
        </section>

        {projects.length > 0 && (
          <section className="cs-home-recents" aria-labelledby="home-recent-title">
            <SectionHead
              id="home-recent-title"
              glyph={<Glyph kind="gate" lit />}
              title={t("home.recent")}
              sub={copy("recentSub")}
              count={projects.length}
            >
              {projects.length > RECENT_LIMIT && (
                <button className="cs-home-textlink" onClick={() => setShowAll(!showAll)}>
                  {showAll ? copy("showFewer") : copy("showAll", { n: projects.length })}
                </button>
              )}
            </SectionHead>
            <div className="cs-home-cards">
              {shown.map((m, i) => (
                <RecentCard key={m.id} meta={m} latest={i === 0} onChange={refresh} />
              ))}
            </div>
          </section>
        )}

        <section data-home-section="examples" aria-labelledby="home-examples-title">
          <div id="home-examples">
            <SectionHead
              id="home-examples-title"
              glyph={<Glyph kind="digit" lit />}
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
                build={ex.build}
                speed={ex.speed}
                initialView={ex.initialView}
              />
            ))}
          </div>
        </section>

        <TeachStrip locale={locale} />
      </div>
    </div>
  );
}

/* ---------- Hero: a real half adder you can flip ---------- */

const HERO_LABELS: Record<"sum" | "carry", Record<Locale, string>> = {
  sum: { en: "Sum", pt: "Soma", fr: "Somme", hi: "योग", "zh-TW": "和", "zh-CN": "和" },
  carry: { en: "Carry", pt: "Vai-um", fr: "Retenue", hi: "कैरी", "zh-TW": "進位", "zh-CN": "进位" },
};

function heroProject(locale: Locale): Project {
  return {
    id: "home-hero",
    name: "Half adder",
    main: "main",
    updatedAt: 0,
    circuits: {
      main: {
        id: "main",
        name: "Half adder",
        notes: [],
        parts: [
          { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {}, label: "A" },
          { id: "b", kind: "switch", x: 0, y: 6, rot: 0, props: {}, label: "B" },
          { id: "x", kind: "xor", x: 12, y: 0, rot: 0, props: {} },
          { id: "n", kind: "and", x: 12, y: 6, rot: 0, props: {} },
          { id: "s", kind: "led", x: 24, y: 1, rot: 0, props: {}, label: HERO_LABELS.sum[locale] },
          {
            id: "c",
            kind: "led",
            x: 24,
            y: 7,
            rot: 0,
            props: { color: "#ffb547" },
            label: HERO_LABELS.carry[locale],
          },
        ],
        wires: [
          { id: "w1", from: { part: "a", pin: "o" }, to: { part: "x", pin: "i0" } },
          { id: "w2", from: { part: "b", pin: "o" }, to: { part: "x", pin: "i1" } },
          { id: "w3", from: { part: "a", pin: "o" }, to: { part: "n", pin: "i0" } },
          { id: "w4", from: { part: "b", pin: "o" }, to: { part: "n", pin: "i1" } },
          { id: "w5", from: { part: "x", pin: "o" }, to: { part: "s", pin: "i" } },
          { id: "w6", from: { part: "n", pin: "o" }, to: { part: "c", pin: "i" } },
        ],
      },
    },
  };
}

function LiveBoard({ locale }: { locale: Locale }) {
  const project = useMemo(() => heroProject(locale), [locale]);
  const engine = useMemo(() => {
    const e = new Engine();
    e.compile(project, project.main);
    e.setInput("a", 1);
    return e;
  }, [project]);
  const [, bump] = useReducer((n: number) => n + 1, 0);
  const c = project.circuits[project.main]!;
  const routes = useMemo(() => routeCircuit(c, project), [c, project]);
  const box = useMemo(() => bounds(project), [project]);
  const parts = c.parts.map((p) => {
    const g = partGeom(p, project);
    const sig: Record<string, { v: number; u: number; w: number }> = {};
    let key = "";
    for (const pin of g.pins) {
      const val = engine.value(engine.netAt(p.id, pin.id, pin.dir === "out" ? "out" : "in"), pin.width);
      sig[pin.id] = { v: val.v, u: val.u, w: pin.width };
      key += `${pin.id}${val.v}.${val.u};`;
    }
    return { p, g, sig, key };
  });
  const value = (id: string) => engine.getInput(id);
  const lit = (id: string) => (parts.find((x) => x.p.id === id)?.sig.i?.v ?? 0) as number;
  const toggle = (id: string) => {
    engine.setInput(id, value(id) ? 0 : 1);
    bump();
  };
  const a = value("a");
  const b = value("b");
  const pad = 4;
  const vb = `${(box.x0 - pad) * G} ${(box.y0 - pad / 2) * G} ${(box.x1 - box.x0 + pad * 2) * G} ${(box.y1 - box.y0 + pad) * G}`;
  return (
    <figure className="cs-home-board" aria-label={homeText(locale, "tryIt")}>
      <div className="cs-home-board-head">
        <span className="cs-home-board-title">{homeText(locale, "tryIt")}</span>
        <span className="cs-home-board-sum mono" aria-live="polite">
          {a} + {b} = {lit("c")}
          {lit("s")}
          <small>{homeText(locale, "inBinary")}</small>
        </span>
      </div>
      <svg
        className="cs-home-board-svg"
        viewBox={vb}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={homeText(locale, "halfAdder")}
      >
        <SvgDefs />
        {c.wires.map((w) => {
          const pts = routes.get(w.id);
          if (!pts) return null;
          const from = parts.find((x) => x.p.id === w.from.part);
          const on = from?.sig[w.from.pin];
          return (
            <path
              key={w.id}
              d={roundedPath(
                pts.map((pt) => ({ x: pt.x * G, y: pt.y * G })),
                6,
              )}
              fill="none"
              stroke={sigColor(on)}
              strokeWidth={on?.v ? 2.6 : 2}
              strokeLinecap="round"
              className="cs-home-board-wire"
            />
          );
        })}
        {parts.map(({ p, g, sig, key }) => {
          const isSwitch = p.kind === "switch";
          const label = p.label;
          const body = (
            <g transform={rotTransform(p.rot, g.w, g.h)}>
              <PartBody
                part={p}
                props={propsOf(p)}
                w={g.w}
                h={g.h}
                pins={g.pins}
                sig={sig}
                sigKey={key}
                locale={locale}
                input={isSwitch ? value(p.id) : undefined}
              />
            </g>
          );
          return (
            <g key={p.id} transform={`translate(${p.x * G} ${p.y * G})`}>
              {isSwitch ? (
                <g
                  className="cs-home-board-switch"
                  role="switch"
                  tabIndex={0}
                  aria-checked={value(p.id) === 1}
                  aria-label={label}
                  onClick={() => toggle(p.id)}
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      toggle(p.id);
                    }
                  }}
                >
                  <rect
                    x={-14}
                    y={-8}
                    width={g.w * G + 22}
                    height={g.h * G + 16}
                    rx={10}
                    className="cs-home-board-hit"
                  />
                  {body}
                </g>
              ) : (
                body
              )}
              {label && (
                <text
                  x={isSwitch ? -8 : g.w * G + 8}
                  y={(g.h * G) / 2}
                  textAnchor={isSwitch ? "end" : "start"}
                  dominantBaseline="central"
                  className="cs-home-board-label"
                >
                  {label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="cs-home-board-foot">{homeText(locale, "tryHint")}</figcaption>
    </figure>
  );
}

function bounds(project: Project) {
  const c = project.circuits[project.main]!;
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
  return { x0, y0, x1, y1 };
}

/* ---------- Ways in ---------- */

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
          {progress !== undefined && <progress className="cs-kit-meter" max={1} value={progress} aria-hidden="true" />}
          <span>{meta}</span>
        </span>
      </span>
    </button>
  );
}

/* ---------- Cards ---------- */

function ExampleCard({
  name,
  blurb,
  build,
  speed,
  initialView,
}: {
  name: string;
  blurb: string;
  build: (locale?: Locale) => Project;
  speed: number;
  initialView?: ViewMode;
}) {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const descriptionId = useId();
  const project = useMemo(() => build(locale), [build, locale]);
  return (
    <button
      className="cs-kit-card cs-home-card"
      aria-label={`${t("home.open")} ${name}`}
      aria-describedby={descriptionId}
      onClick={() => {
        // Looking at an example is not making a circuit: it joins "Your circuits" only once you change it.
        loadProject(openWithoutSaving(build(locale)), { view: initialView });
        editor.set({ running: true, speed });
      }}
    >
      <div className="cs-kit-card-art cs-home-thumb">
        <CircuitThumb project={project} />
        <span className="cs-home-run" aria-hidden="true">
          <I.play size={12} />
        </span>
      </div>
      <div className="cs-kit-card-body">
        <b className="cs-kit-card-title">{name}</b>
        <span className="cs-kit-card-text" id={descriptionId}>
          {blurb}
        </span>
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
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !menuRef.current?.contains(e.target as Node))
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
        <span className="cs-kit-card-text" id={descriptionId}>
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
            <button role="menuitem" className="cs-home-menu-danger" onClick={() => setMenu("confirm")}>
              <I.trash size={15} /> {t("home.delete")}
            </button>
          </div>
        )}
        {menu === "confirm" && (
          <div className="cs-home-menu" role="alertdialog" aria-label={homeText(locale, "deleteAsk", { name: meta.name })}>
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

/* ---------- Teachers ---------- */

function TeachStrip({ locale }: { locale: Locale }) {
  const [copied, setCopied] = useState<string | null>(null);
  const base = `${location.origin}${location.pathname}`;
  const links: { id: string; label: string; hash: string }[] = [
    { id: "course", label: homeText(locale, "linkCourse"), hash: `#/learn/${TOPICS[0]?.id ?? ""}` },
    { id: "map", label: homeText(locale, "linkMap"), hash: "#/map" },
    { id: "level", label: homeText(locale, "linkFirst"), hash: "#/level/wire" },
  ];
  const copyLink = async (id: string, hash: string) => {
    try {
      await navigator.clipboard.writeText(base + hash);
      setCopied(id);
      setTimeout(() => setCopied((c) => (c === id ? null : c)), 1800);
    } catch {
      prompt(homeText(locale, "copyPrompt"), base + hash);
    }
  };
  return (
    <section className="cs-kit-card cs-home-teach" aria-labelledby="home-teach-title">
      <Glyph kind="fanout" lit />
      <div className="cs-home-teach-copy">
        <h2 id="home-teach-title">{homeText(locale, "teachTitle")}</h2>
        <p>{homeText(locale, "teachBody")}</p>
      </div>
      <div className="cs-home-teach-links">
        {links.map((l) => (
          <button key={l.id} className="cs-home-chip" onClick={() => void copyLink(l.id, l.hash)}>
            {copied === l.id ? <I.check size={14} /> : <I.copy size={14} />}
            {copied === l.id ? homeText(locale, "copied") : l.label}
          </button>
        ))}
      </div>
    </section>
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
  if (!c || !content) return <svg className="cs-clear-board" aria-hidden="true" focusable="false" />;
  const pad = 3;
  const vb = `${(content.x0 - pad) * G} ${(content.y0 - pad) * G} ${(content.x1 - content.x0 + pad * 2) * G} ${(content.y1 - content.y0 + pad * 2) * G}`;
  return (
    <svg
      className="cs-clear-board"
      viewBox={vb}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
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
