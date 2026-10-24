import { use, useMemo } from "react";
import { playSeconds } from "./playClock";
import { tx, type Text } from "../i18n";
import { TOPICS } from "../course/syllabus";
import { readDone, sectionDone } from "../course/progress";
import { LEVEL_TOPIC, PROGRAM_TOPIC } from "../course/practice";
import { INSIGHTS } from "../game/insights";
import { ORDERS, readHub } from "../game/hub";
import { LEVELS } from "../game/levels";
import { getProgress } from "../state/storage";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { PUZZLES } from "../cpu8/puzzles";
import { readProgramStars } from "../cpu8/progress";
import { AppHeader } from "./AppNav";
import { LocalePicker } from "./LocalePicker";
import { CHAPTERS } from "../game/levels";
import { NODES, researchState } from "../game/research";
import { PARTS } from "../course/syllabus";
import { I } from "./icons";
import { goToNode, useResearch } from "./Objectives";
import { kindLabel } from "./homeCopy";
import { chapterCount, nextStep, nodeChapters } from "./mapLayout";
import { progressText } from "./progressCopy";
import { programText } from "../cpu8/programCopy";
import "./progress.css";

/* ---------- What each activity teaches ---------- */

// Which puzzles practise which lesson lives with the course, so lessons can link to them too.
export { PROGRAM_TOPIC } from "../course/practice";

/** Lesson steps live in topic modules that load with the course; Progress waits for them once. */
let courseLoad: Promise<unknown> | null = null;
const loadCourse = () => (courseLoad ??= import("../course/install"));

export interface TopicMastery {
  id: string;
  code: string;
  title: Text;
  part: number;
  /** 0..1 */
  mastery: number;
  did: number;
  of: number;
  /** Lesson steps finished and in total (0 of 0 for topics still being written). */
  stepsDone: number;
  steps: number;
}

/**
 * Mastery per topic, from what you DID: every lesson step, plus the map puzzles, CPU programs and
 * Workshop orders that practise it. A puzzle a lesson step opens counts once, as that step.
 */
export function topicMastery(): TopicMastery[] {
  const done = readDone();
  const solved = getProgress();
  const hub = readHub();
  const programs = readProgramStars();
  return TOPICS.map((t) => {
    const steps = t.sections.length;
    const stepsDone = t.sections.filter((s) => sectionDone(t, s, done, solved)).length;
    // a topic still being written has no steps yet; finishing it on the map still counts
    let did = steps ? stepsDone : done[`topic:${t.id}`] ? 2 : 0;
    let of = steps || 2;
    const inLessons = new Set(t.sections.map((s) => s.lab?.level).filter(Boolean));
    for (const l of LEVELS)
      if (LEVEL_TOPIC[l.id] === t.id && !inLessons.has(l.id)) {
        of++;
        if (solved[l.id]) did++;
      }
    for (const p of PUZZLES)
      if (PROGRAM_TOPIC[p.id] === t.id) {
        of++;
        if (programs[p.id]) did++;
      }
    for (const o of ORDERS)
      if (INSIGHTS[`order:${o.id}`]?.topic === t.id) {
        of++;
        if (hub.completed.includes(o.id)) did++;
      }
    return { id: t.id, code: t.code, title: t.title, part: t.part, mastery: did / of, did, of, stepsDone, steps };
  });
}

/** The lesson to pick up: the first one you started and didn't finish, else the first one not started. */
export function lessonToResume(topics: TopicMastery[]) {
  const open = topics.filter((x) => x.steps > 0 && x.stepsDone < x.steps);
  return open.find((x) => x.stepsDone > 0) ?? open[0];
}

/** One sentence per idea you've earned — the "I can explain this now" list. */
function learned(): Text[] {
  let seen: string[] = [];
  try {
    seen = JSON.parse(localStorage.getItem("forge:insights") ?? "[]");
  } catch {
    /* ignore */
  }
  // game mechanics (like production lines) aren't computer science; everything else is
  return seen
    .filter((k) => k !== "mech:lines")
    .map((k) => INSIGHTS[k]?.text)
    .filter((x): x is Text => !!x);
}

const firstSentence = (s: string) => {
  const m = s.match(/^.*?[.!?。！？।](\s|$)/);
  return (m ? m[0] : s).trim();
};

export function Journey() {
  use(loadCourse());
  const locale = useStore(editor, (s) => s.locale);
  const p = (key: Parameters<typeof progressText>[1], vars?: Record<string, string | number>) =>
    progressText(locale, key, vars);
  const topics = useMemo(() => topicMastery(), []);
  const ideas = useMemo(() => learned(), []);
  const hub = useMemo(() => readHub(), []);
  const progress = getProgress();
  const solved = LEVELS.filter((l) => progress[l.id]).length;
  const programs = Object.values(readProgramStars()).filter((x) => x > 0).length;
  const secs = playSeconds();
  const hours = Math.floor(secs / 3600);
  const mins = Math.floor((secs % 3600) / 60);
  const steps = topics.reduce((n, x) => n + x.steps, 0);
  const stepsDone = topics.reduce((n, x) => n + x.stepsDone, 0);
  const resume = lessonToResume(topics);
  const { state, objectives } = useResearch();
  const next = nextStep(state, objectives);
  const chapters = useMemo(() => {
    const st = researchState();
    const of = nodeChapters();
    const names = CHAPTERS[locale] ?? CHAPTERS.en;
    return Array.from({ length: chapterCount() }, (_, i) => {
      const members = NODES.filter((n) => of.get(n.id) === i);
      const done = members.filter((n) => st.get(n.id) === "done").length;
      return { i, name: names[i] ?? CHAPTERS.en[i]!, done, total: members.length };
    }).filter((c) => c.total > 0);
  }, [locale]);

  return (
    <div className="journey cs-progress">
      <AppHeader current="journey">
        <LocalePicker compact />
      </AppHeader>
      <div className="cs-progress-body">
        <div className="cs-progress-intro">
          <div>
            <h1>{p("title")}</h1>
            <p>{p("sub")}</p>
          </div>
          <div className="cs-progress-actions">
          {resume && (
            <button className="cs-progress-resume" onClick={() => editor.set({ screen: "course", courseTopic: resume.id })}>
              <span className="cs-progress-resume-icon" aria-hidden="true">
                <I.book size={16} />
              </span>
              <span>
                <small>
                  {resume.stepsDone ? p("resume") : p("startLesson")} ·{" "}
                  {p("stepOf", { n: Math.min(resume.stepsDone + 1, resume.steps), m: resume.steps })}
                </small>
                <b>{tx(resume.title, locale)}</b>
              </span>
            </button>
          )}
          {next && (
            <button className="cs-progress-next" onClick={() => goToNode(next)}>
              <span className="cs-progress-next-icon" aria-hidden="true">
                <I.play size={16} />
              </span>
              <span>
                <small>
                  {p("next")} · {kindLabel(locale, next.kind)}
                </small>
                <b>{next.kind === "program" ? programText(locale, next.ref, "title") || tx(next.title, locale) : tx(next.title, locale)}</b>
              </span>
            </button>
          )}
          </div>
        </div>

        <section className="cs-progress-stats" aria-label={p("title")}>
          <Stat value={hours ? `${hours}h ${mins}m` : `${mins}m`} label={p("time")} />
          <Stat value={solved} of={p("ofTotal", { total: LEVELS.length })} label={p("puzzles")} ratio={solved / LEVELS.length} />
          <Stat value={stepsDone} of={p("ofTotal", { total: steps })} label={p("lessons")} ratio={stepsDone / Math.max(1, steps)} />
          <Stat value={programs} of={p("ofTotal", { total: PUZZLES.length })} label={p("programs")} ratio={programs / PUZZLES.length} />
          {hub.total > 0 && <Stat value={hub.total.toLocaleString(locale)} label={p("items")} />}
        </section>

        <section className="cs-progress-section" aria-labelledby="pr-chapters">
          <h2 id="pr-chapters">{p("chapters")}</h2>
          <p className="cs-progress-sub">{p("chaptersSub")}</p>
          <div className="cs-progress-badges">
            {chapters.map((c) => (
              <button
                key={c.i}
                className="cs-progress-badge"
                data-done={c.done === c.total || undefined}
                onClick={() => editor.set({ screen: "research", placing: null })}
              >
                <Ring ratio={c.done / c.total} done={c.done === c.total} label={c.i + 1} />
                <b>{c.name}</b>
                <small>
                  {c.done}/{c.total}
                </small>
              </button>
            ))}
          </div>
        </section>

        <section className="cs-progress-section" aria-labelledby="pr-skills">
          <h2 id="pr-skills">{p("skills")}</h2>
          <p className="cs-progress-sub">{p("skillsSub")}</p>
          <div className="cs-progress-parts">
            {[0, 1, 2].map((part) => {
              const list = topics.filter((x) => x.part === part);
              const did = list.reduce((n, x) => n + x.did, 0);
              const of = list.reduce((n, x) => n + x.of, 0);
              return (
                <div key={part} className="cs-progress-part">
                  <h3>
                    <span>{PARTS[part] ? tx(PARTS[part], locale) : p("partOf", { n: part + 1 })}</span>
                    <span className="cs-progress-tally">
                      {did}/{of}
                    </span>
                  </h3>
                  {list.map((x) => (
                    <button
                      key={x.id}
                      className="cs-progress-topic"
                      data-level={x.mastery >= 1 ? "full" : x.mastery > 0 ? "some" : undefined}
                      onClick={() => editor.set({ screen: "course", courseTopic: x.id })}
                      aria-label={`${tx(x.title, locale)}: ${p("skillDid", { did: x.did, of: x.of })}`}
                    >
                      <span className="cs-progress-topic-name">{tx(x.title, locale)}</span>
                      {x.mastery >= 1 ? (
                        <I.check size={14} />
                      ) : (
                        <span className="cs-progress-tally" aria-hidden="true">
                          {x.did}/{x.of}
                        </span>
                      )}
                      <progress max={1} value={x.mastery} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </section>

        <section className="cs-progress-section" aria-labelledby="pr-ideas">
          <h2 id="pr-ideas">
            {p("ideas")} <span className="cs-progress-count">{ideas.length}</span>
          </h2>
          {ideas.length ? (
            <ul className="cs-progress-ideas">
              {ideas.map((x, i) => (
                <li key={i}>
                  <span aria-hidden="true">
                    <I.check size={14} />
                  </span>
                  {firstSentence(tx(x, locale))}
                </li>
              ))}
            </ul>
          ) : (
            <p className="cs-progress-sub">{p("none")}</p>
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({ value, of, label, ratio }: { value: string | number; of?: string; label: string; ratio?: number }) {
  return (
    <div className="cs-progress-stat">
      <small>{label}</small>
      <b>
        {value} {of && <span>{of}</span>}
      </b>
      {ratio !== undefined && <progress max={1} value={ratio} aria-hidden="true" />}
    </div>
  );
}

/** A chapter badge: a ring that fills as the chapter is finished. */
function Ring({ ratio, done, label }: { ratio: number; done: boolean; label: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <svg className="cs-progress-ring" viewBox="0 0 52 52" width={52} height={52} aria-hidden="true">
      <circle cx={26} cy={26} r={r} className="cs-progress-ring-track" />
      {ratio > 0 && (
        <circle
          cx={26}
          cy={26}
          r={r}
          className="cs-progress-ring-fill"
          strokeDasharray={`${c * ratio} ${c}`}
          transform="rotate(-90 26 26)"
        />
      )}
      {done ? (
        <path d="M18 26.5l5.5 5.5L34 21" className="cs-progress-ring-check" />
      ) : (
        <text x={26} y={26} textAnchor="middle" dominantBaseline="central">
          {label}
        </text>
      )}
    </svg>
  );
}
