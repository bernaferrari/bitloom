import { useState } from "react";
import { editor } from "../state/editor";
import {
  checkExperiment,
  experimentStore,
  keepExperiment,
  returnToOriginal,
  startExperiment,
  type ExperimentGoal,
  type ExperimentResult,
  type ExperimentValidation,
} from "../state/experiments";
import { useStore } from "../state/store";
import { useT } from "./useT";
import "./experimentPanel.css";

export function ExperimentPanel({
  showLaunch = false,
  validation,
}: {
  showLaunch?: boolean;
  validation?: ExperimentValidation;
}) {
  const t = useT();
  const session = useStore(experimentStore, (s) => s.session);
  const projectId = useStore(editor, (s) => s.project.id);
  const locale = useStore(editor, (s) => s.locale);
  const showPath = useStore(editor, (s) => s.showCritical);
  const [error, setError] = useState<ExperimentResult | null>(null);
  const act = (result: ExperimentResult) => setError(result.ok ? null : result);
  if (!session) {
    if (!showLaunch) return null;
    const launch = (goal: ExperimentGoal) => act(startExperiment(goal, validation));
    return (
      <section className="cs-experiment-panel" aria-label={t("experiment.title")}>
        <p className="cs-experiment-note">{t("experiment.copy")}</p>
        <div className="cs-experiment-actions">
          <button className="btn ghost" type="button" onClick={() => launch("smaller")}>
            {t("experiment.smaller")}
          </button>
          <button className="btn ghost" type="button" onClick={() => launch("faster")}>
            {t("experiment.faster")}
          </button>
        </div>
        {error && !error.ok && (
          <p className="cs-experiment-note" role="alert">
            {t(`experiment.${error.reason}`)}
          </p>
        )}
      </section>
    );
  }
  if (session.projectId !== projectId) return null;
  const status = session.check.status;
  const statusText =
    status === "passed"
      ? t("experiment.passed", { n: session.check.cases })
      : status === "failed"
        ? session.check.failed === null
          ? t("experiment.failedUnknown")
          : t("experiment.failed", { n: session.check.failed, total: session.check.cases })
        : t(`experiment.${status}`);
  const rate = (value: number | undefined) =>
    value === undefined ? "—" : value.toLocaleString(locale, { maximumFractionDigits: 2 });
  return (
    <section
      className="cs-experiment-panel"
      aria-label={t("experiment.title")}
      data-experiment-panel
    >
      <div className="cs-experiment-heading">
        <h3>{t("experiment.title")}</h3>
        <span>{t(`experiment.${session.goal}`)}</span>
      </div>
      <p className="cs-experiment-status" role="status" data-experiment-check={status}>
        {statusText}
      </p>
      <p className="cs-experiment-note">
        {t(session.goal === "smaller" ? "experiment.areaNote" : "experiment.pathNote", {
          n: session.goal === "smaller" ? session.current.gates : session.current.critical,
        })}
      </p>
      {session.goal !== "smaller" && (
        <button
          className="btn ghost"
          type="button"
          aria-pressed={showPath}
          onClick={() => editor.set({ showCritical: !showPath })}
        >
          {t("experiment.path")}
        </button>
      )}
      <details className="cs-experiment-comparison">
        <summary>{t("experiment.details")}</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">{t("experiment.wholeCircuit")}</th>
              <th scope="col">{t("experiment.baseline")}</th>
              <th scope="col">{t("experiment.current")}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{t("experiment.gates")}</th>
              <td>{session.baseline.gates}</td>
              <td>{session.current.gates}</td>
            </tr>
            <tr>
              <th scope="row">{t("experiment.delay")}</th>
              <td>{session.baseline.critical}</td>
              <td>{session.current.critical}</td>
            </tr>
            {session.baseline.rate !== undefined && (
              <tr>
                <th scope="row">
                  {session.label} · {t("experiment.rate")}
                </th>
                <td>{rate(session.baseline.rate)}</td>
                <td>{rate(session.current.rate)}</td>
              </tr>
            )}
          </tbody>
        </table>
        {session.baseline.rate !== undefined && (
          <p className="cs-experiment-note">{t("experiment.measureScope")}</p>
        )}
        {session.targetRate !== undefined && (
          <p className="cs-experiment-note">
            {t("experiment.target")}: {rate(session.targetRate)} {t("experiment.rate")}
          </p>
        )}
      </details>
      {session.saveFailed && (
        <p className="cs-experiment-note" role="alert">
          {t("experiment.saveFailed")}
        </p>
      )}
      <div className="cs-experiment-actions">
        <button className="btn ghost" type="button" onClick={() => act(checkExperiment())}>
          {t("experiment.check")}
        </button>
        <button
          className="btn primary"
          type="button"
          disabled={status !== "passed"}
          onClick={() => act(keepExperiment())}
        >
          {t("experiment.keep")}
        </button>
        <button className="btn ghost" type="button" onClick={() => act(returnToOriginal())}>
          {t("experiment.return")}
        </button>
      </div>
    </section>
  );
}
