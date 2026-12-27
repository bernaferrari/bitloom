import { useState } from "react";
import type { Project } from "../model/types";
import * as api from "../net/api";
import { prepareAssignment } from "./assignment";
import { assignmentLink, checkStatus, type ClassroomActions } from "./classroomActions";
import { SPEC_LIMITS } from "./gradeCore";

interface Props {
  selected: api.ClassDetail;
  owner: string;
  legacy: boolean;
  project: Project;
  actions: ClassroomActions;
  onCreated(code: string): Promise<void>;
  viewResults(code: string): Promise<void>;
}

/** One draft per selected class. A change of class must clear any private vectors. */
export function ClassAssignments({
  selected,
  owner,
  legacy,
  project,
  actions,
  onCreated,
  viewResults,
}: Props) {
  const { t, locale, act, data, setMessage } = actions;
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [vectors, setVectors] = useState("");
  const [privateTests, setPrivateTests] = useState(false);
  const [due, setDue] = useState(""),
    [showResults, setShowResults] = useState(true);
  return (
    <>
      <h3>{selected.name}</h3>
      <p>
        {t("joinCode")} · <strong>{selected.joinCode}</strong> · {t("students")} ·{" "}
        {selected.students}
      </p>
      {selected.retainUntil && (
        <p>{t("deleteDate", { date: new Date(selected.retainUntil).toLocaleString(locale) })}</p>
      )}
      <label>
        {t("title")}{" "}
        <input value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label>
        {t("instructions")}{" "}
        <textarea
          value={instructions}
          maxLength={4000}
          onChange={(e) => setInstructions(e.target.value)}
        />
      </label>
      <label>
        {t("dueDate")}{" "}
        <input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} />
      </label>
      <label>
        <input
          type="checkbox"
          checked={showResults}
          onChange={(e) => setShowResults(e.target.checked)}
        />
        {t("showResults")}
      </label>
      {!legacy && (
        <label>
          <input
            type="checkbox"
            checked={privateTests}
            onChange={(e) => setPrivateTests(e.target.checked)}
          />
          {t("privateTests")}
        </label>
      )}
      {privateTests && <p>{t("privateHint")}</p>}
      {!showResults && !privateTests && <p>{t("publicHint")}</p>}
      <p>{t("reference", SPEC_LIMITS)}</p>
      <details>
        <summary>{t("custom")}</summary>
        <p>{t("customHint")}</p>
        <label>
          {t("vectors")}{" "}
          <textarea
            spellCheck={false}
            maxLength={200000}
            value={vectors}
            placeholder={"A B | Y\n0 0 | 0\n1 1 | 1"}
            onChange={(e) => setVectors(e.target.value)}
          />
        </label>
      </details>
      <button
        type="button"
        className="btn"
        disabled={!title.trim()}
        onClick={() =>
          void act(async () => {
            const deadline = due ? new Date(due).getTime() : null;
            if (selected.retainUntil && deadline && deadline >= selected.retainUntil)
              throw new Error(t("beforeDeletion"));
            const prepared = prepareAssignment(project, vectors);
            if (!prepared.ok) {
              if (prepared.reason === "invalidVectors")
                throw new Error(t("invalidVectors", { line: prepared.line }));
              if (prepared.reason === "referenceFailed")
                throw new Error(t("referenceFailed") + " " + checkStatus(prepared.result, t));
              throw new Error(t(prepared.reason, SPEC_LIMITS));
            }
            const { starter, locked, spec } = prepared;
            const result = data(
              await api.createAssignment(selected.id, owner, {
                title: title.trim(),
                instructions,
                starter,
                locked,
                spec,
                due: deadline,
                showResults,
                privateTests,
              }),
            );
            setVectors("");
            await onCreated(result.code);
            setMessage(`${t("ready")} · ${assignmentLink(result.code)}`);
          })
        }
      >
        {t("createAssignment")}
      </button>
      <ul>
        {selected.assignments.map((a) => (
          <li key={a.code}>
            <a href={assignmentLink(a.code)}>{a.title}</a> · {t("submissions")} · {a.submitted}{" "}
            <button
              type="button"
              className="btn"
              onClick={() => void act(() => viewResults(a.code))}
            >
              {t("results")}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
