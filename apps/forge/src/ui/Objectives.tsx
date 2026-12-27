import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { tx } from "../i18n";
import { LIBRARY } from "../model/library";
import { NODES, markMilestone, nodeById, objectives, researchBus, researchState, useResearchVersion, type ResearchNode } from "../game/research";
import { checkMilestone, newWatch } from "../game/milestones";
import { levelById } from "../game/levels";
import { solvedChips } from "../game/runner";
import { activeCircuit, editor, engine, loadProject, toast } from "../state/editor";
import { useStore } from "../state/store";
import { loadStored } from "../state/storage";
import { partLabel, translate } from "../i18n";
import { startLevel } from "../state/startLevel";
import { sfx } from "./sound";
import { I } from "./icons";
import { useT } from "./useT";
import { showReveal } from "./Reveal";
import { mapText } from "./mapCopy";
import type { Project } from "../model/types";

/* ---------- Progress bus: re-render objectives anywhere when research changes ---------- */

let known: Set<string> | null = null;

/** Call after anything that might complete research. Announces unlocks and the next objective. */
export function notifyProgress() {
  const st = researchState();
  const doneNow = new Set([...st].filter(([, s]) => s === "done").map(([id]) => id));
  if (known && editor.get().machineMode !== "level") {
    const fresh = [...doneNow].filter((id) => !known!.has(id));
    const { locale, screen, project } = editor.get();
    // A puzzle solved on screen already says so in its goal card, with its own Next button.
    const onScreen = (n: ResearchNode) =>
      (screen === "editor" && n.kind === "level" && n.ref === project.levelId) ||
      (screen === "programs" && n.kind === "program");
    let revealed = false;
    let quiet = true;
    for (const id of fresh) {
      const n = nodeById(id)!;
      const parts = (n.unlocks ?? []).map((k) => partLabel(locale, k, LIBRARY[k]?.name ?? k));
      // big moments (new parts, milestones) get the reveal card; small ones a toast
      const big = parts.length > 0 || n.kind === "milestone";
      revealed ||= big;
      quiet &&= onScreen(n);
      if (!big && onScreen(n)) continue;
      setTimeout(() => {
        if (big) showReveal(id);
        else toast(`${tx(n.title, locale)} · ${mapText(locale, "done")}`, "ok");
        sfx("unlock");
      }, 900);
    }
    if (fresh.length && !revealed && !quiet) {
      const next = objectives(1)[0];
      if (next) setTimeout(() => toast(`${translate(locale, "research.next")}: ${tx(next.title, locale)}`, "info"), 2600);
    }
  }
  known = doneNow;
  researchBus.set((s) => ({ v: s.v + 1 }));
}

export function useResearch() {
  useResearchVersion();
  return { state: researchState(), objectives: objectives(3) };
}

/* ---------- Workshop ---------- */

export const WORKSHOP_ID = "p_workshop";

export function openWorkshop() {
  const stored = loadStored(WORKSHOP_ID);
  const chips = solvedChips();
  const project: Project = stored
    ? { ...stored, workshop: true, circuits: { ...stored.circuits, ...chips, [stored.main]: { ...stored.circuits[stored.main]!, notes: stored.circuits[stored.main]!.notes.filter((n) => n.id !== "t_ws") } } }
    : {
        id: WORKSHOP_ID,
        name: "Workshop",
        workshop: true,
        main: "c_ws",
        circuits: {
          ...chips,
          c_ws: {
            id: "c_ws",
            name: "Workshop",
            parts: [],
            wires: [],
            notes: [],
          },
        },
        updatedAt: Date.now(),
      };
  loadProject(project);
  editor.set({ running: true, fromCourse: false });
}

/* ---------- Going to an objective ---------- */

export function goToNode(n: ResearchNode) {
  if (n.kind === "level") {
    const lv = levelById(n.ref);
    if (lv) startLevel(lv);
  } else if (n.kind === "topic") editor.set({ screen: "course", courseTopic: n.ref });
  else if (n.kind === "program") editor.set({ screen: "programs", programId: n.ref });
  else {
    // milestones and hub orders both happen in the workshop
    const s = editor.get();
    if (!s.project.workshop || s.screen !== "editor") openWorkshop();
  }
}

const KIND_LABEL: Record<string, string> = { level: "research.build", topic: "research.learn", milestone: "research.milestone", order: "research.order", program: "research.program" };

/* ---------- Floating objectives (editor) ---------- */

export function ObjectivesHUD() {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const project = useStore(editor, (s) => s.project);
  // free-build circuits keep the canvas clear: objectives start as a small pill
  const [open, setOpen] = useState(false);
  const { objectives: objs } = useResearch();
  // the workshop's hub panel owns milestone watching
  const live = useMilestoneWatcher(project, false);
  if (project.levelId || project.workshop) return null;
  if (!open)
    return (
      <button className="obj-mini" type="button" aria-label={`${t("research.objectives")}: ${objs.length}`} onClick={() => setOpen(true)}>
        <I.map size={14} aria-hidden /> {objs.length}
      </button>
    );
  return (
    <div className="obj-hud">
      <div className="obj-head">
        <span>{t("research.objectives")}</span>
        <button className="icon-btn" type="button" aria-label={t("research.tree")} onClick={() => editor.set({ screen: "research" })} title={t("research.tree")}>
          <I.layers size={14} />
        </button>
        <button className="icon-btn" type="button" aria-label={t("gm.close")} onClick={() => setOpen(false)}>
          <I.chevronDown size={14} />
        </button>
      </div>
      {objs.map((n) => (
        <div key={n.id} className={`obj obj-${n.kind}`}>
          <div className="obj-text">
            <small>{t(KIND_LABEL[n.kind]!)}</small>
            <b>{tx(n.title, locale)}</b>
            {n.goal && <span>{tx(n.goal, locale)}</span>}
            {n.kind === "milestone" && project.workshop && live[n.ref] && <em>{live[n.ref]}</em>}
          </div>
          {!((n.kind === "milestone" || n.kind === "order") && project.workshop) && (
            <button type="button" className="btn sm" onClick={() => goToNode(n)}>
              {t("research.go")}
            </button>
          )}
        </div>
      ))}
      {!project.workshop && (
        <button className="btn sm ghost obj-ws" onClick={openWorkshop}>
          <I.factory size={14} aria-hidden /> {t("research.workshop")}
        </button>
      )}
    </div>
  );
}

/** Compact objectives list used inside the workshop's hub panel. */
export function ObjectivesList() {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const project = useStore(editor, (s) => s.project);
  const { objectives: objs } = useResearch();
  const live = useMilestoneWatcher(project);
  return (
    <div className="obj-list">
      <div className="obj-list-head">
        {t("research.objectives")}
        <button type="button" className="btn sm ghost" onClick={() => editor.set({ screen: "research" })}>
          <I.map size={14} aria-hidden /> {t("game.puzzleMap")}
        </button>
      </div>
      {objs.map((n) => (
        <div key={n.id} className={`obj-row obj-${n.kind}`}>
          <div>
            <b>{tx(n.title, locale)}</b>
            {n.goal && <small>{tx(n.goal, locale)}</small>}
            {live[n.ref] && <em>{live[n.ref]}</em>}
          </div>
          {n.kind !== "milestone" && n.kind !== "order" && (
            <button type="button" className="btn sm" onClick={() => goToNode(n)}>
              {t("research.go")}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

/** Watches the live workshop circuit and completes milestones when they happen. */
function useMilestoneWatcher(project: Project, enabled = true) {
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const watch = useRef(newWatch());
  const [live, setLive] = useState<Record<string, string>>({});
  useEffect(() => {
    watch.current = newWatch();
  }, [project.id, project.main]);
  useEffect(() => {
    if (!project.workshop || !enabled) return;
    const st = researchState();
    const details: Record<string, string> = {};
    for (const n of NODES) {
      if (n.kind !== "milestone" || st.get(n.id) !== "available") continue;
      const r = checkMilestone(n.ref, { engine, circuit: activeCircuit(), project, watch: watch.current });
      if (r.detail) details[n.ref] = r.detail;
      if (r.done) {
        markMilestone(n.ref);
        sfx("success");
        notifyProgress();
      }
    }
    setLive((prev) => (JSON.stringify(prev) === JSON.stringify(details) ? prev : details));
  });
  return live;
}

/* ---------- "Next objective" call to action ---------- */

export function NextObjective({ className = "btn primary" }: { className?: string }) {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const { objectives: objs } = useResearch();
  const n = objs[0];
  if (!n) return null;
  return (
    <button className={className} onClick={() => goToNode(n)}>
      {t("research.next")}: {tx(n.title, locale)} <I.arrowRight size={14} aria-hidden />
    </button>
  );
}

export const allNodes = NODES;
