import { useEffect, useId, useState } from "react";
import { translate, tx } from "../i18n";
import { orderById } from "../game/hub";
import { endlessOrder } from "../game/factory";
import { editor } from "../state/editor";
import { createStore, useStore } from "../state/store";
import { Leaderboard } from "./social";
import { isConfigured } from "../net/api";
import { objectives } from "../game/research";
import { goToNode } from "./Objectives";
import type { Project } from "../model/types";
import { startExperiment, type ExperimentGoal } from "../state/experiments";
import { workshopValidator } from "../game/workshopValidation";
import { I } from "./icons";
import { useModalDialog } from "./useModalDialog";

/**
 * A working production line is a complete achievement. Legacy scores remain compatible
 * with saves; comparisons and experiments are an explicit choice after completion.
 */
export interface Completion {
  orderId: string;
  seconds: number;
  gatesPerLane: number;
  critical: number;
  rate: number;
  lanes: number;
  par: { gates: number; critical: number } | null;
  project?: Project;
  workingLanes?: number[];
}

export const completeStore = createStore<{ current: Completion | null }>({ current: null });

const STARS_KEY = "forge:stars";
export function readStars(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(STARS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

/** Matching par is a perfect score (★★★); within half again of par is ★★; any working design is ★. */
export function starsFor(c: Pick<Completion, "gatesPerLane" | "critical" | "par">) {
  if (!c.par) return 3;
  const mine = Math.max(1, c.gatesPerLane) * (c.critical + 1);
  const par = Math.max(1, c.par.gates) * (c.par.critical + 1);
  return mine <= par ? 3 : mine <= par * 1.5 ? 2 : 1;
}

/** Better than the reference design — worth saying out loud. */
export function beatsPar(c: Pick<Completion, "gatesPerLane" | "critical" | "par">) {
  if (!c.par) return false;
  return (
    Math.max(1, c.gatesPerLane) * (c.critical + 1) < Math.max(1, c.par.gates) * (c.par.critical + 1)
  );
}

export function showCompletion(c: Completion) {
  const stars = starsFor(c);
  const all = readStars();
  if ((all[c.orderId] ?? 0) < stars) {
    all[c.orderId] = stars;
    try {
      localStorage.setItem(STARS_KEY, JSON.stringify(all));
    } catch {
      /* ignore */
    }
  }
  completeStore.set({
    current: { ...c, project: structuredClone(c.project ?? editor.get().project) },
  });
}

const productOf = (id: string) =>
  id.startsWith("endless-") ? endlessOrder(Number(id.slice(8))) : orderById(id);

export function OrderComplete() {
  const c = useStore(completeStore, (s) => s.current);
  const locale = useStore(editor, (s) => s.locale);
  const [board, setBoard] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleId = useId();
  const close = () => completeStore.set({ current: null });
  const dialog = useModalDialog(!!c, close);
  useEffect(() => {
    setBoard(false);
    setError(null);
  }, [c]);
  if (!c) return null;
  const o = productOf(c.orderId);
  if (!o) return null;
  const t = (k: string, v?: Record<string, string | number>) => translate(locale, k, v);
  const mm = Math.floor(c.seconds / 60);
  const ss = Math.round(c.seconds % 60);
  const explore = (goal: ExperimentGoal) => {
    if (!c.project) return;
    const result = startExperiment(goal, {
      label: tx(o.title, locale),
      sourceProject: c.project,
      check: workshopValidator(c.orderId, c.workingLanes),
      targetRate: goal === "faster" ? o.minRate : undefined,
    });
    if (result.ok) close();
    else setError(t(`experiment.${result.reason}`));
  };
  return (
    <dialog
      ref={dialog}
      className="scrim cs-native-modal cs-completion-modal"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <article className="cs-completion-card" key={c.orderId}>
        <header className="cs-completion-top">
          <span className="cs-completion-label">
            <I.check size={16} aria-hidden /> {t("oc.complete")}
          </span>
          <button className="icon-btn" type="button" aria-label={t("gm.close")} onClick={close}>
            <I.x size={16} aria-hidden />
          </button>
        </header>
        <div className="cs-completion-heading">
          <span className="cs-completion-symbol" aria-hidden>
            {o.symbol}
          </span>
          <h2 id={titleId}>{tx(o.title, locale)}</h2>
        </div>
        <p className="cs-completion-lead">{t("oc.ready")}</p>
        <details className="cs-completion-details">
          <summary>{t("oc.details")}</summary>
          <dl className="cs-completion-measures">
            <div>
              <dt>{t("oc.gates")}</dt>
              <dd>{c.gatesPerLane}</dd>
            </div>
            <div>
              <dt>{t("experiment.delay")}</dt>
              <dd>{c.critical}</dd>
            </div>
            <div>
              <dt>{t("oc.rate")}</dt>
              <dd>{c.rate.toFixed(1)}</dd>
            </div>
            <div>
              <dt>{t("oc.time")}</dt>
              <dd>{mm ? `${mm}:${String(ss).padStart(2, "0")}` : `${ss}s`}</dd>
            </div>
          </dl>
        </details>
        {c.project && (
          <details className="cs-completion-explore">
            <summary>{t("oc.explore")}</summary>
            <p>{t("experiment.copy")}</p>
            <div className="cs-completion-choices">
              <button className="btn ghost" type="button" onClick={() => explore("smaller")}>
                {t("experiment.smaller")}
              </button>
              <button className="btn ghost" type="button" onClick={() => explore("faster")}>
                {t("experiment.faster")}
              </button>
            </div>
            {isConfigured() && !c.orderId.startsWith("endless-") && (
              <button
                className="btn ghost"
                type="button"
                onClick={() => setBoard(!board)}
                aria-expanded={board}
              >
                {t("oc.compareOptIn")}
              </button>
            )}
            {board && (
              <Leaderboard
                order={c.orderId}
                mine={{ gatesPerLane: c.gatesPerLane, critical: c.critical, lanes: c.lanes }}
                rows={5}
                bare
              />
            )}
            {error && <p role="alert">{error}</p>}
          </details>
        )}
        <footer className="cs-completion-actions">
          <button
            className="btn primary go"
            type="button"
            data-modal-autofocus
            onClick={() => {
              close();
              const n = objectives(1)[0];
              if (n) goToNode(n);
            }}
          >
            {t("level.continue")} <I.arrowRight size={16} aria-hidden />
          </button>
        </footer>
      </article>
    </dialog>
  );
}
