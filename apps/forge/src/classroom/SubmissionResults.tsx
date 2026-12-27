import * as api from "../net/api";
import { loadProject } from "../state/editor";
import { projectFrom, type ClassroomActions } from "./classroomActions";

const download = (text: string, name: string) => {
  const url = URL.createObjectURL(
    new Blob([text], {
      type: name.endsWith(".json") ? "application/json" : "text/csv;charset=utf-8",
    }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

interface Props {
  owner: string;
  dashboard: api.Dashboard;
  setDashboard(dashboard: api.Dashboard): void;
  actions: ClassroomActions;
}

export function SubmissionResults({ owner, dashboard, setDashboard, actions }: Props) {
  const { t, busy, act, data, setMessage } = actions;
  return (
    <section>
      <h3>
        {dashboard.class.name} · {dashboard.assignment.title}
      </h3>
      <div className="cs-classroom-modes">
        {!dashboard.assignment.showResults && (
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() =>
              void act(async () => {
                const updated = data(
                  await api.updateAssignment(dashboard.assignment.code, owner, {
                    showResults: true,
                  }),
                );
                setDashboard({ ...dashboard, assignment: updated });
                setMessage(t("released", { title: updated.title }));
              })
            }
          >
            {t("release")}
          </button>
        )}
        <button
          type="button"
          className="btn"
          disabled={busy}
          onClick={() =>
            void act(async () => {
              const csv = data(await api.exportSubmissionsCsv(dashboard.assignment.code, owner));
              download(csv, `${dashboard.assignment.code}.csv`);
            })
          }
        >
          {t("csv")}
        </button>
      </div>
      {dashboard.rows.some((row) => row.simulatorVersion && row.testVersion) && (
        <p>{t("protect")}</p>
      )}
      <table>
        <thead>
          <tr>
            <th>{t("student")}</th>
            <th>{t("score")}</th>
            <th>{t("attempts")}</th>
            <th>{t("verification")}</th>
            <th>{t("board")}</th>
          </tr>
        </thead>
        <tbody>
          {dashboard.rows.map((row) => (
            <tr key={row.sid}>
              <td>{row.name}</td>
              <td>
                {row.result
                  ? `${row.result.score}/${row.result.maxScore}`
                  : row.at === null
                    ? t("notSubmitted")
                    : t("noScore")}
              </td>
              <td>{row.count}</td>
              <td>{row.at === null ? "—" : row.verified ? t("serverChecked") : t("unverified")}</td>
              <td>
                {row.at !== null && (
                  <button
                    type="button"
                    className="btn"
                    disabled={busy}
                    onClick={() =>
                      void act(async () => {
                        const submission = data(
                          await api.getSubmission(dashboard.assignment.code, row.sid, owner),
                        );
                        loadProject(
                          projectFrom(
                            submission.project,
                            `${row.name} — ${dashboard.assignment.title}`,
                          ),
                        );
                      })
                    }
                  >
                    {t("openCopy")}
                  </button>
                )}
                {row.verified && row.simulatorVersion && row.testVersion && (
                  <button
                    type="button"
                    className="btn"
                    disabled={busy}
                    onClick={() =>
                      void act(async () => {
                        const replay = data(
                          await api.exportReplay(dashboard.assignment.code, row.sid, owner),
                        );
                        download(replay, `${dashboard.assignment.code}-${row.sid}.replay.json`);
                      })
                    }
                  >
                    {t("replay")}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
