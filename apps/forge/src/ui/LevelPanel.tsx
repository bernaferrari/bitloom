import { tx } from "../i18n";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { LESSONS } from "../game/lessons";
import { CHAPTERS, LEVELS, levelById, type Level } from "../game/levels";
import { buildLevelProject, runLevel, type RunResult } from "../game/runner";
import { editor, engine, loadProject, toast } from "../state/editor";
import { useStore } from "../state/store";
import { getProgress, loadStored, saveProgress, saveProject } from "../state/storage";
import { LIBRARY } from "../model/library";
import { I } from "./icons";
import { celebrate } from "./Overlays";
import { NextObjective, notifyProgress } from "./Objectives";
import { sfx } from "./sound";
import { usePartText, useT } from "./useT";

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
  const pt = usePartText();
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const open = useStore(editor, (s) => s.levelPanel);
  const locale = useStore(editor, (s) => s.locale);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const level = levelById(project.levelId);
  const [result, setResult] = useState<RunResult | null>(null);
  const [shown, setShown] = useState(0);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    setResult(null);
    setHint(false);
  }, [level?.id]);
  // Invalidate results when the circuit changes.
  useEffect(() => setResult(null), [project.circuits[project.main]]);
  // Live checking: every edit re-runs the tests silently, so rows go green as you build.
  const live = useMemo(() => (level && active === project.main ? runLevel(level, project) : null), [level, project, active]);
  const [depth, setDepth] = useState<"simple" | "deeper" | null>("simple");
  const livePass = !!live?.pass;
  useEffect(() => {
    if (livePass) sfx("pass");
  }, [livePass]);

  if (!level || active !== project.main) return null;
  const idx = LEVELS.indexOf(level);
  const next = LEVELS[idx + 1];
  const best = getProgress()[level.id]?.best;
  const gates = engine.stats().gates;

  if (!open) {
    return (
      <button className="btn level-mini" style={{ position: "absolute", left: 14, top: 14, zIndex: 4 }} onClick={() => editor.set({ levelPanel: true })}>
        <I.flask size={14} /> {tx(level.title, locale)}
      </button>
    );
  }

  const test = () => {
    const r = runLevel(level, project);
    setResult(r);
    setShown(0);
    const chunk = Math.max(1, Math.ceil(r.cases.length / 32));
    let i = 0;
    const iv = setInterval(() => {
      const from = i;
      i = Math.min(r.cases.length, i + chunk);
      const firstFail = r.cases.slice(from, i).findIndex((c) => !c.pass);
      if (firstFail >= 0) i = from + firstFail + 1;
      setShown(i);
      const c = r.cases[i - 1];
      if (c) sfx(c.pass ? "tick" : "fail");
      if (i >= r.cases.length || (c && !c.pass)) {
        clearInterval(iv);
        setShown(c && !c.pass ? i : r.cases.length);
        if (r.pass) {
          saveProgress(level.id, { best: r.gates, solvedAt: Date.now(), main: project.main, circuits: project.circuits });
          saveProject(project);
          notifyProgress();
          sfx("success");
          celebrate();
          if (level.unlock && next) setTimeout(() => toast(t("level.unlock", { name: level.unlock!.name }), "ok"), 700);
        }
      }
    }, Math.max(45, Math.min(160, 1600 / Math.min(32, r.cases.length))));
  };

  const inputs = level.inputs.map((i) => i.label);
  const outputs = level.outputs.map((o) => o.label);
  const visibleCases = result ? result.cases.slice(0, shown) : null;
  const done = result && shown >= result.cases.length;
  const fails = result?.cases.filter((c) => !c.pass).length ?? 0;
  const s = result?.pass ? stars(result.gates, level.par) : 0;

  return (
    <div className="level-card">
      <header>
        <div style={{ display: "flex", alignItems: "center" }}>
          <span className="chapter">
            {(CHAPTERS[locale] ?? CHAPTERS.en)[level.chapter]} · {idx + 1}/{LEVELS.length}
          </span>
          <button className="icon-btn" style={{ marginLeft: "auto", width: 24, height: 24 }} onClick={() => editor.set({ levelPanel: false })}>
            <I.chevronDown size={14} />
          </button>
        </div>
        <h2>{tx(level.title, locale)}</h2>
        <p>{tx(level.story, locale)}</p>
      </header>
      <div className="body scroll">
        {level.allowed.length > 0 || level.chips.length > 0 ? (
          <div>
            <div className="label" style={{ marginBottom: 6 }}>
              {t("level.parts")}
            </div>
            <div className="allowed">
              {level.allowed.map((k) => (
                <span key={k}>{pt.name(k, LIBRARY[k]?.name ?? k)}</span>
              ))}
              {level.chips
                .map((c) => LEVELS.find((l) => l.id === c)?.unlock)
                .filter(Boolean)
                .map((u) => (
                  <span key={u!.name} style={{ color: u!.color }}>
                    {u!.name}
                  </span>
                ))}
            </div>
          </div>
        ) : null}

        {!result && live && live.cases.length > 0 && (
          <div className="live-progress">
            <div className="bar">
              <i style={{ width: `${(live.cases.filter((c) => c.pass).length / live.cases.length) * 100}%` }} />
            </div>
            <span>{t("level.liveRows", { n: live.cases.filter((c) => c.pass).length, total: live.cases.length })}</span>
          </div>
        )}
        <div className="cases scroll">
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
              {(visibleCases ?? live?.cases ?? previewCases(level)).map((c, i) => {
                const st = result ? (c.pass ? "pass" : "fail") : live ? (c.pass ? "live-pass" : "live-fail") : "pending";
                return (
                  <tr key={i} className={`${st}${result && i === shown - 1 ? " fresh" : ""}`}>
                    {inputs.map((l) => (
                      <td key={l}>{c.inputs[l] ?? "·"}</td>
                    ))}
                    {outputs.map((l) => (
                      <td key={l}>
                        {c.expected[l] ?? "·"}
                        {result && !c.pass && c.got[l] !== c.expected[l] && c.expected[l] !== undefined ? (
                          <span style={{ color: "var(--sig-err)" }}> ≠{c.got[l]}</span>
                        ) : null}
                      </td>
                    ))}
                    <td className="res">{result ? (c.pass ? "✓" : "✕") : live ? (c.pass ? "✓" : "·") : ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {done && result && (
          <div className={`verdict ${result.pass ? "pass" : "fail"}`}>
            {result.pass ? <I.check size={16} /> : <I.x size={16} />}
            {result.pass ? t("level.pass") : `${t("level.fail")} — ${fails} ✕`}
            {result.pass && <span className="score" style={{ marginLeft: "auto" }}><span className="stars">{"★".repeat(s)}{"☆".repeat(3 - s)}</span></span>}
          </div>
        )}
        {hint && <div className="hint-box">💡 {tx(level.hint, locale)}</div>}
        {LESSONS[level.id] && (
          <div className="lesson">
            <div className="lesson-tabs">
              <button className={depth === "simple" ? "on" : ""} onClick={() => setDepth(depth === "simple" ? null : "simple")}>
                {t("level.learn")}
              </button>
              <button className={depth === "deeper" ? "on" : ""} onClick={() => setDepth(depth === "deeper" ? null : "deeper")}>
                {t("level.deeper")}
              </button>
            </div>
            {depth && <p className={depth}>{tx(LESSONS[level.id]![depth], locale)}</p>}
          </div>
        )}
      </div>
      <footer>
        <div className="score">
          <span>{t("level.gates", { n: gates })}</span>
          <span>·</span>
          <span>{t("level.par", { n: level.par })}</span>
          {best !== undefined && (
            <>
              <span>·</span>
              <span>{t("level.best", { n: best })}</span>
            </>
          )}
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          {!hint && (
            <button className="btn sm ghost" onClick={() => setHint(true)}>
              {t("level.hint")}
            </button>
          )}
          {result?.pass && done ? (
            <NextObjective className="btn sm go" />
          ) : (
            <button className={`btn sm primary${livePass && !result ? " ready" : ""}`} onClick={test}>
              <I.play size={11} /> {t("level.test")}
            </button>
          )}
        </div>
      </footer>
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
