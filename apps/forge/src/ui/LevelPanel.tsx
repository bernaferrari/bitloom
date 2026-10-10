import { tx } from "../i18n";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { LESSONS } from "../game/lessons";
import { CHAPTERS, LEVELS, levelById, type Level } from "../game/levels";
import { buildLevelProject, runLevel, type RunResult } from "../game/runner";
import { editor, engine, loadProject, toast } from "../state/editor";
import { useStore } from "../state/store";
import { getProgress, loadStored, saveProgress, saveProject } from "../state/storage";
import { celebrate } from "./Overlays";
import { NextObjective, notifyProgress } from "./Objectives";
import { sfx } from "./sound";
import { useT } from "./useT";
import { LIBRARY } from "../model/library";

export function startLevel(level: Level) {
  const stored = loadStored(`p_level_${level.id}`);
  const fresh = buildLevelProject(level);
  if (stored) {
    // keep the player's work but refresh unlocked chips
    const circuits = { ...fresh.circuits, ...Object.fromEntries(Object.entries(stored.circuits).filter(([id]) => id === stored.main || !fresh.circuits[id])) };
    loadProject({ ...stored, circuits });
  } else loadProject(fresh);
  editor.set({ levelPanel: true, running: false, bottom: null });
}

function stars(gates: number, par: number) {
  if (gates <= par) return 3;
  if (gates <= Math.ceil(par * 1.5) + 1) return 2;
  return 1;
}

export function LevelPanel() {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const locale = useStore(editor, (s) => s.locale);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const level = levelById(project.levelId);
  const [result, setResult] = useState<RunResult | null>(null);
  const [shown, setShown] = useState(0);
  const [panel, setPanel] = useState<"table" | "learn" | "hint" | null>(null);

  useEffect(() => {
    setResult(null);
    setPanel(null);
  }, [level?.id]);
  // Invalidate results when the circuit changes.
  useEffect(() => setResult(null), [project.circuits[project.main]]);
  // Live checking: every edit re-runs the tests silently, so rows go green as you build.
  const live = useMemo(() => (level && active === project.main ? runLevel(level, project) : null), [level, project, active]);
  const livePass = !!live?.pass;
  // No "Test" button: the moment the circuit is right, the check plays by itself
  // (after a short beat, so a half-placed wire never triggers it mid-gesture).
  const autoTest = useRef<() => void>(() => {});
  useEffect(() => {
    if (!livePass) return;
    sfx("pass");
    const tm = setTimeout(() => autoTest.current(), 450);
    return () => clearTimeout(tm);
  }, [livePass]);

  if (!level || active !== project.main) return null;
  const idx = LEVELS.indexOf(level);
  const next = LEVELS[idx + 1];
  const best = getProgress()[level.id]?.best;
  const gates = engine.stats().gates;

  // Truth-table levels can put any row's inputs on your real circuit: switches flip, lights answer.
  const main = project.circuits[project.main]!;
  const inPart = (label: string) => main.parts.find((p) => p.label === label && LIBRARY[p.kind]?.boundary === "input");
  const show = (c: { inputs: Record<string, number | "X"> } | undefined) => {
    if (!c || !level.fn) return;
    for (const [label, v] of Object.entries(c.inputs)) {
      const part = inPart(label);
      if (part && typeof v === "number") engine.setInput(part.id, v);
    }
  };

  const test = () => {
    const r = runLevel(level, project);
    setResult(r);
    setShown(0);
    const chunk = Math.max(1, Math.ceil(r.cases.length / 32));
    let i = 0;
    const iv = setInterval(() => {
      i = Math.min(r.cases.length, i + chunk);
      setShown(i);
      const c = r.cases[i - 1];
      show(c);
      if (c) sfx(c.pass ? "tick" : "fail");
      // every row runs (never stop at the first failure): you see the whole picture at once
      if (i >= r.cases.length) {
        clearInterval(iv);
        setShown(r.cases.length);
        if (!r.pass) {
          setPanel("table");
          // park the circuit on the first wrong row so what you see is what failed
          show(r.cases.find((x) => !x.pass));
        }
        if (r.pass) {
          saveProgress(level.id, { best: r.gates, solvedAt: Date.now(), main: project.main, circuits: project.circuits });
          saveProject(project);
          notifyProgress();
          sfx("success");
          celebrate();
          if (level.unlock && next) setTimeout(() => toast(t("level.unlock", { name: level.unlock!.name }), "ok"), 700);
        }
      }
    }, Math.max(60, Math.min(380, 2400 / Math.min(32, r.cases.length))));
  };
  autoTest.current = test;

  const inputs = level.inputs.map((i) => i.label);
  const outputs = level.outputs.map((o) => o.label);
  const visibleCases = result ? result.cases.slice(0, shown) : null;
  const done = result && shown >= result.cases.length;
  const fails = result?.cases.filter((c) => !c.pass).length ?? 0;
  const s = result?.pass ? stars(result.gates, level.par) : 0;
  const rows = visibleCases ?? live?.cases ?? previewCases(level);
  const solved = !!(result?.pass && done);
  const right = live?.cases.filter((c) => c.pass).length ?? 0;
  const total = live?.cases.length ?? rows.length;

  return (
    <div className={`lv-card${solved ? " solved" : ""}${done && !result?.pass ? " failed" : ""}`}>
      <div className="lv-head">
        <span className="lv-num">{idx + 1}</span>
        <div className="lv-titles">
          <small>{(CHAPTERS[locale] ?? CHAPTERS.en)[level.chapter]}</small>
          <b>{tx(level.title, locale)}</b>
        </div>
        <div className="lv-tools">
          <button className={`lv-tool${panel === "table" ? " on" : ""}`} onClick={() => setPanel(panel === "table" ? null : "table")} aria-pressed={panel === "table"}>
            {t("level.table")}
          </button>
          {LESSONS[level.id] && (
            <button className={`lv-tool${panel === "learn" ? " on" : ""}`} onClick={() => setPanel(panel === "learn" ? null : "learn")} aria-pressed={panel === "learn"}>
              {t("level.learn")}
            </button>
          )}
          <button className={`lv-tool${panel === "hint" ? " on" : ""}`} onClick={() => setPanel(panel === "hint" ? null : "hint")} aria-pressed={panel === "hint"}>
            💡
          </button>
        </div>
      </div>

      {solved ? (
        <div className="lv-win">
          <span className="lv-stars" aria-label={`${s}/3`}>
            {[1, 2, 3].map((n) => (
              <i key={n} className={n <= s ? "on" : ""} style={{ animationDelay: `${n * 140}ms` }}>
                ★
              </i>
            ))}
          </span>
          <div className="lv-win-text">
            <b>{t("level.pass")}</b>
            <small>{s < 3 ? t("level.improve", { par: level.par }) : t("level.gates", { n: result!.gates })}</small>
          </div>
          <NextObjective className="btn go lv-next" />
        </div>
      ) : (
        <>
          <p className="lv-goal">{tx(level.story, locale)}</p>
          <div className="lv-progress" title={t("level.liveRows", { n: right, total })}>
            {total <= 24 ? (
              <span className="lv-dots">
                {rows.map((c, i) => (
                  <i key={i} className={result ? (i < shown ? (c.pass ? "ok" : "bad") : "") : c.pass ? "ok" : ""} />
                ))}
              </span>
            ) : (
              <span className="lv-bar">
                <i style={{ width: `${(right / Math.max(1, total)) * 100}%` }} />
              </span>
            )}
            <span className="lv-count">
              {right}/{total}
            </span>
            <span className="lv-gates">
              {t("level.gates", { n: gates })} · {t("level.par", { n: level.par })}
              {best !== undefined ? ` · ${t("level.best", { n: best })}` : ""}
            </span>
          </div>
          {done && !result?.pass && (
            <p className="lv-fail">
              {t("level.fail")} — {fails} ✕
            </p>
          )}
        </>
      )}

      {panel === "hint" && <div className="lv-extra lv-hint">💡 {tx(level.hint, locale)}</div>}
      {panel === "learn" && LESSONS[level.id] && (
        <div className="lv-extra">
          <p>{tx(LESSONS[level.id]!.simple, locale)}</p>
          <details>
            <summary>{t("level.deeper")}</summary>
            <p>{tx(LESSONS[level.id]!.deeper, locale)}</p>
          </details>
        </div>
      )}
      {panel === "table" && (
        <div className="lv-extra cases scroll">
          <table>
            <thead>
              <tr>
                {inputs.map((l) => (
                  <th key={l}>{l}</th>
                ))}
                {outputs.map((l) => (
                  <th key={l} style={{ color: "var(--sig-high)" }}>
                    {l}
                  </th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((c, i) => {
                const st = result ? (c.pass ? "pass" : "fail") : live ? (c.pass ? "live-pass" : "live-fail") : "pending";
                return (
                  <tr key={i} className={`${st}${level.fn ? " pick" : ""}`} onClick={() => show(c)} title={level.fn ? t("level.tryRow") : undefined}>
                    {inputs.map((l) => (
                      <td key={l}>{c.inputs[l] ?? "·"}</td>
                    ))}
                    {outputs.map((l) => (
                      <td key={l}>
                        {c.expected[l] ?? "·"}
                        {result && !c.pass && c.got[l] !== c.expected[l] && c.expected[l] !== undefined ? <span style={{ color: "var(--sig-err)" }}> ≠{c.got[l]}</span> : null}
                      </td>
                    ))}
                    <td className="res">{c.pass ? "✓" : ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function previewCases(level: Level) {
  if (level.fn) {
    const total = level.inputs.reduce((s, x) => s + (x.bits ?? 1), 0);
    if (total > 4) return [];
    const rows = [];
    for (let n = 0; n < 1 << total; n++) {
      const ins = level.inputs.map((_, i) => (n >> (level.inputs.length - 1 - i)) & 1);
      const out = level.fn(ins);
      rows.push({
        inputs: Object.fromEntries(level.inputs.map((io, i) => [io.label, ins[i]!])),
        expected: Object.fromEntries(level.outputs.map((io, i) => [io.label, out[i]!])),
        got: {} as Record<string, number | "X">,
        pass: false,
      });
    }
    return rows;
  }
  const state: Record<string, number> = Object.fromEntries(level.inputs.map((i) => [i.label, 0]));
  return (level.steps ?? []).map((st) => {
    Object.assign(state, st.set ?? {});
    return { inputs: { ...state }, expected: st.expect ?? {}, got: {} as Record<string, number | "X">, pass: false };
  });
}
