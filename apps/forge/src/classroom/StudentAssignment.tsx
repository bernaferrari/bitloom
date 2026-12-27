import { useState } from "react";
import type { Project } from "../model/types";
import * as api from "../net/api";
import { loadProject } from "../state/editor";
import {
  assignmentLink,
  checkStatus,
  projectFrom,
  submissionStatus,
  type ClassroomActions,
} from "./classroomActions";
import { grade } from "./gradeCore";

interface Props {
  project: Project;
  initialCode: string;
  visible: boolean;
  actions: ClassroomActions;
}

export function StudentAssignment({ project, initialCode, visible, actions }: Props) {
  const { t, locale, setMessage, act, data, busy } = actions;
  const [code, setCode] = useState(initialCode);
  const [name, setName] = useState("");
  const [assignment, setAssignment] = useState<api.AssignmentView | null>(null);
  const [choices, setChoices] = useState<Pick<api.AssignmentView, "code" | "title" | "open">[]>([]);
  const changeCode = (next: string) => {
    setCode(next.trim().toUpperCase());
    setAssignment(null);
    setChoices([]);
    setMessage("");
  };
  const loadAssignment = async (next: string) => {
    changeCode(next);
    const value = data(await api.getAssignment(next));
    setAssignment(value);
    // Keep the right assignment prefilled when the student returns from the editor.
    if (location.hash === "#/teach")
      history.replaceState(history.state, "", assignmentLink(value.code));
    setMessage(
      value.mine
        ? `${t("saved")} ${t("attempts")} · ${value.mine.count}. ${submissionStatus(value.mine, t)}`
        : t("loaded"),
    );
  };
  const joinOrLoad = async () => {
    if (code.length !== 6) return loadAssignment(code);
    changeCode(code);
    const joined = data(await api.joinClass(code, name));
    setChoices(joined.assignments);
    setMessage(
      `${joined.class.name}. ${joined.assignments.length ? t("chooseAssignment") : t("noAssignments")}`,
    );
  };
  const checkBoard = (target: api.AssignmentView) =>
    target.spec
      ? grade(project, target.spec, {
          locked: target.locked,
          starter: { main: target.starter.root, circuits: target.starter.circuits },
        })
      : undefined;
  return (
    <fieldset disabled={busy} hidden={!visible}>
      <legend>{t("forStudents")}</legend>
      <label>
        {t("code")}{" "}
        <input value={code} maxLength={8} onChange={(e) => changeCode(e.target.value)} />
      </label>
      <label>
        {t("name")}{" "}
        <input
          value={name}
          maxLength={24}
          onChange={(e) => setName(e.target.value)}
          autoComplete="nickname"
        />
      </label>
      <p>{t("codeHelp")}</p>
      <button
        type="button"
        className="btn"
        disabled={code.length !== 8 && !(code.length === 6 && name.trim())}
        onClick={() => void act(joinOrLoad)}
      >
        {t("load")}
      </button>
      {choices.length > 0 && (
        <ul>
          {choices.map((choice) => (
            <li key={choice.code}>
              <button
                type="button"
                className="btn"
                onClick={() => void act(() => loadAssignment(choice.code))}
              >
                {choice.title}
              </button>{" "}
              · {choice.code} · {choice.open ? t("open") : t("closed")}
            </li>
          ))}
        </ul>
      )}
      {assignment && (
        <>
          <h3>{assignment.title}</h3>
          <p>{assignment.instructions}</p>
          <p>
            {assignment.className} ·{" "}
            {assignment.due
              ? t("due", { date: new Date(assignment.due).toLocaleString(locale) })
              : t("noDue")}{" "}
            · {assignment.open ? t("accepting") : t("closed")}
          </p>
          {assignment.mine && (
            <button
              type="button"
              className="btn"
              onClick={() =>
                void act(async () => {
                  const saved = data(await api.getMySubmission(assignment.code));
                  loadProject(projectFrom(saved.project, assignment.title));
                })
              }
            >
              {t("openLatest")}
            </button>
          )}
          <button
            type="button"
            className="btn"
            onClick={() => loadProject(projectFrom(assignment.starter, assignment.title))}
          >
            {t("openStarter")}
          </button>
          {assignment.retainUntil && (
            <p>
              {t("deleteDate", { date: new Date(assignment.retainUntil).toLocaleString(locale) })}
            </p>
          )}
          {assignment.spec ? (
            <button
              type="button"
              className="btn"
              onClick={() => {
                const result = checkBoard(assignment);
                if (result) setMessage(checkStatus(result, t));
              }}
            >
              {t("check")}
            </button>
          ) : (
            <p>{t("privateStudent")}</p>
          )}
          <button
            type="button"
            className="btn"
            disabled={!name.trim() || !assignment.open}
            onClick={() =>
              void act(async () => {
                const { submission } = data(
                  await api.submitAssignment(
                    assignment.code,
                    name,
                    { root: project.main, circuits: project.circuits },
                    checkBoard(assignment),
                  ),
                );
                setAssignment({ ...assignment, mine: submission });
                setMessage(`${t("submitted")} ${submissionStatus(submission, t)}`);
              })
            }
          >
            {t("submit")}
          </button>
        </>
      )}
    </fieldset>
  );
}
