import { layoutLength } from "../layoutStyle";
import type { CSSProperties } from "react";
import { useMemo } from "react";
import { playSeconds } from "./playClock";
import { tx, type Text } from "../i18n";
import { TOPICS } from "../course/syllabus";
import { readDone } from "../course/progress";
import { INSIGHTS } from "../game/insights";
import { ORDERS, readHub } from "../game/hub";
import { LEVELS } from "../game/levels";
import { getProgress } from "../state/storage";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { PUZZLES } from "../cpu8/puzzles";
import { readProgramStars } from "../cpu8/progress";
import { Logo } from "./icons";
import { LocalePicker } from "./LocalePicker";
import { useT } from "./useT";

/* ---------- What each activity teaches ---------- */

/** The course topic each campaign level exercises. */
const LEVEL_TOPIC: Record<string, string> = {
  wire: "digital",
  not: "cmos",
  and: "cmos",
  or: "comb",
  xor: "comb",
  mux: "comb",
  half: "comb",
  full: "comb",
  adder4: "perf",
  latch: "seq",
  dlatch: "seq",
  flipflop: "seq",
  counter: "fsm",
  checker: "parallel",
  blend: "info",
  alu: "isa",
  // Your own CPU
  decode: "isa",
  alu8: "isa",
  regfile8: "beta",
  pc8: "beta",
  breath: "beta",
  loops: "beta",
  memio: "beta",
  minibeta: "beta",
};

/** The course topic each programming puzzle exercises. */
export const PROGRAM_TOPIC: Record<string, string> = {
  echo: "asm",
  add2: "asm",
  countdown: "asm",
  sum: "asm",
  mul: "asm",
  max: "asm",
  fib: "asm",
  reverse: "beta",
  "double-call": "stacks",
};

export interface TopicMastery {
  id: string;
  code: string;
  title: Text;
  part: number;
  /** 0..1 */
  mastery: number;
  did: number;
  of: number;
}

/** Mastery per topic, from what you DID: the course topic (counts double), levels and factory orders. */
export function topicMastery(): TopicMastery[] {
  const done = readDone();
  const solved = getProgress();
  const hub = readHub();
  const programs = readProgramStars();
  return TOPICS.map((t) => {
    let did = done[`topic:${t.id}`] ? 2 : 0;
    let of = 2;
    for (const l of LEVELS)
      if (LEVEL_TOPIC[l.id] === t.id) {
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
    return { id: t.id, code: t.code, title: t.title, part: t.part, mastery: did / of, did, of };
  });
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
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const topics = useMemo(() => topicMastery(), []);
  const ideas = useMemo(() => learned(), []);
  const hub = useMemo(() => readHub(), []);
  const solved = Object.keys(getProgress()).length;
  const secs = playSeconds();
  const hours = Math.floor(secs / 3600);
  const mins = Math.floor((secs % 3600) / 60);
  const started = topics.filter((x) => x.mastery > 0).length;
  const parts = [0, 1, 2];

  return (
    <div className="journey">
      <header className="jr-top">
        <button className="brand" onClick={() => editor.set({ screen: "home" })}>
          <Logo />
          <span className="wordmark">Forge</span>
        </button>
        <span className="jr-title">{t("journey.title")}</span>
        <span className="forge-grow" />
        <LocalePicker />
      </header>
      <div className="jr-body">
        <section className="jr-hero">
          <div className="jr-stat big">
            <b>{hours ? `${hours}h ${mins}m` : `${mins}m`}</b>
            <small>{t("journey.time")}</small>
          </div>
          <div className="jr-stat">
            <b>
              {started}/{topics.length}
            </b>
            <small>{t("journey.topics")}</small>
          </div>
          <div className="jr-stat">
            <b>{solved}</b>
            <small>{t("journey.levels")}</small>
          </div>
          <div className="jr-stat">
            <b>{hub.total.toLocaleString()}</b>
            <small>{t("journey.items")}</small>
          </div>
          <div className="jr-stat">
            <b>{hub.completed.length}</b>
            <small>{t("journey.lines")}</small>
          </div>
        </section>

        <h2>{t("journey.map")}</h2>
        <p className="jr-sub">{t("journey.mapSub")}</p>
        <div className="jr-parts">
          {parts.map((p) => (
            <div key={p} className="jr-part">
              {topics
                .filter((x) => x.part === p)
                .map((x) => (
                  <button
                    key={x.id}
                    className={`jr-topic${x.mastery >= 1 ? " full" : x.mastery > 0 ? " some" : ""}`}
                    onClick={() => editor.set({ screen: "course", courseTopic: x.id })}
                    title={`${x.did}/${x.of}`}
                  >
                    <span className="jr-code">{x.code}</span>
                    <span className="jr-name">{tx(x.title, locale)}</span>
                    <span className="jr-meter">
                      <i
                        className={`${true && `${Math.round(x.mastery * 100)}%` != null ? " forge-layout-width" : ""}`}
                        style={
                          {
                            "--forge-layout-width": layoutLength(`${Math.round(x.mastery * 100)}%`),
                          } as CSSProperties
                        }
                      />
                    </span>
                  </button>
                ))}
            </div>
          ))}
        </div>

        <h2>{t("journey.ideas", { n: ideas.length })}</h2>
        {ideas.length ? (
          <ul className="jr-ideas">
            {ideas.map((x, i) => (
              <li key={i}>
                <span>✓</span> {firstSentence(tx(x, locale))}
              </li>
            ))}
          </ul>
        ) : (
          <p className="jr-sub">{t("journey.none")}</p>
        )}
      </div>
    </div>
  );
}
