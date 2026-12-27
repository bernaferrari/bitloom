import "./classroom.css";
import { useEffect, useState } from "react";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { classroomText } from "./classroomCopy";
import { failure, type ClassroomActions } from "./classroomActions";
import { ClassAssignments } from "./ClassAssignments";
import { SubmissionResults } from "./SubmissionResults";
import { StudentAssignment } from "./StudentAssignment";
import * as api from "../net/api";

const OWNER_KEY = "forge:classroom-owner";
const storedOwner = () => {
  try {
    return localStorage.getItem(OWNER_KEY) ?? "";
  } catch {
    return "";
  }
};

/** Real classroom actions; local-only deployments keep their existing share-link workflow. */
export default function ClassroomPanel() {
  const locale = useStore(editor, (value) => value.locale);
  const t = classroomText(locale);
  const project = useStore(editor, (value) => value.project),
    [owner, setOwner] = useState(storedOwner);
  const [session, setSession] = useState<{
    managed: boolean;
    teacher: boolean;
    legacy?: boolean;
  } | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [retainUntil, setRetainUntil] = useState("");
  const [backupKey, setBackupKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [mode, setMode] = useState<"teacher" | "student">(() =>
    new URLSearchParams(location.search).has("assignment") ? "student" : "teacher",
  );
  const [classes, setClasses] = useState<api.ClassInfo[]>([]),
    [selected, setSelected] = useState<api.ClassDetail | null>(null);
  const [className, setClassName] = useState("");
  const [initialCode, setInitialCode] = useState(
    () => new URLSearchParams(location.search).get("assignment")?.trim().toUpperCase() ?? "",
  );
  const [dashboard, setDashboard] = useState<api.Dashboard | null>(null);
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    if (!api.isConfigured()) return;
    const ctrl = new AbortController();
    void api.classroomSession(ctrl.signal).then(async (result) => {
      if (ctrl.signal.aborted) return;
      if (
        !result.ok &&
        (result.offline || (result.status !== 404 && result.error !== "owner_required"))
      ) {
        setMessage(failure(result, classroomText(locale)));
        return;
      }
      // Earlier servers have no session endpoint. Keep their existing key workflow.
      const info =
        result.ok && typeof result.data?.managed === "boolean"
          ? result.data
          : { managed: false, teacher: true, legacy: true };
      setSession(info);
      if (!info.managed) return;
      setOwner("");
      if (!info.teacher) {
        setMode("student");
        return;
      }
      const response = await api.listClasses("", ctrl.signal);
      if (!ctrl.signal.aborted && response.ok) setClasses(response.data.classes);
    });
    return () => ctrl.abort();
  }, [locale]);
  const act = async (work: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      await work();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  };
  const data = <T,>(result: api.ApiResult<T>): T => {
    if (!result.ok) throw new Error(failure(result, t));
    return result.data;
  };
  const selectClass = async (id: string, token = owner) => {
    setDashboard(null);
    setSelected(data(await api.getClass(id, token)));
  };
  const rememberOwner = (token: string) => {
    setShowKey(false);
    setConfirmed(false);
    setOwner(token);
    try {
      localStorage.setItem(OWNER_KEY, token);
      return true;
    } catch {
      return false;
    }
  };
  const restoreClasses = async () => {
    const token = backupKey.trim();
    const restored = data(await api.listClasses(token)).classes;
    if (!restored.length) throw new Error(t("missingClasses"));
    setSelected(null);
    setDashboard(null);
    setClasses(restored);
    setBackupKey("");
    setMessage(rememberOwner(token) ? t("restored") : t("temporary"));
  };
  const viewResults = async (assignmentCode: string) => {
    setDashboard(null);
    const results = data(await api.getSubmissions(assignmentCode, owner));
    setDashboard(results);
    setSelected(
      (current) =>
        current && {
          ...current,
          students: results.class.students,
          assignments: current.assignments.map((item) =>
            item.code === assignmentCode ? results.assignment : item,
          ),
        },
    );
  };
  const actions: ClassroomActions = { t, locale, act, data, setMessage, busy };
  return (
    <section className="insp-section cs-classroom" aria-label={t("classroom")}>
      <p>
        {t("current")} · <strong>{project.name}</strong>
      </p>
      <div className="cs-classroom-modes" role="group" aria-label={t("role")}>
        <button
          type="button"
          disabled={busy || !session?.teacher}
          className={mode === "teacher" ? "btn primary" : "btn"}
          aria-pressed={mode === "teacher"}
          onClick={() => {
            setMode("teacher");
            setMessage("");
          }}
        >
          {t("teach")}
        </button>
        <button
          type="button"
          disabled={busy}
          className={mode === "student" ? "btn primary" : "btn"}
          aria-pressed={mode === "student"}
          onClick={() => {
            setMode("student");
            setMessage("");
            setShowKey(false);
            setConfirmed(false);
          }}
        >
          {t("join")}
        </button>
      </div>
      <fieldset
        disabled={busy || !session?.teacher}
        hidden={mode !== "teacher" || !session?.teacher}
      >
        <legend>{t("teachers")}</legend>
        <label>
          {t("className")}{" "}
          <input value={className} maxLength={60} onChange={(e) => setClassName(e.target.value)} />
        </label>
        {!session?.legacy && (
          <>
            <label>
              {t("retention")}{" "}
              <input
                type="datetime-local"
                value={retainUntil}
                onChange={(e) => setRetainUntil(e.target.value)}
              />
            </label>
            <p>{retainUntil ? t("permanent") : t("blank")}</p>
          </>
        )}
        <button
          type="button"
          className="btn"
          disabled={!className.trim()}
          onClick={() =>
            void act(async () => {
              const expiration = retainUntil ? new Date(retainUntil).getTime() : null;
              if (expiration !== null && !(expiration > Date.now())) throw new Error(t("future"));
              const result = data(await api.createClass(className, owner || undefined, expiration));
              const token = result.ownerToken ?? owner;
              const saved = session?.managed || rememberOwner(token);
              setRetainUntil("");
              setClasses(data(await api.listClasses(token)).classes);
              await selectClass(result.class.id, token);
              setMessage(
                session?.managed
                  ? t("managedCreated")
                  : saved
                    ? t("created")
                    : t("createdTemporary"),
              );
            })
          }
        >
          {t("create")}
        </button>
        {(owner || session?.managed) && (
          <button
            type="button"
            className="btn"
            onClick={() =>
              void act(async () => {
                setClasses(data(await api.listClasses(owner)).classes);
                if (selected) await selectClass(selected.id);
              })
            }
          >
            {t("refresh")}
          </button>
        )}
        {!session?.managed && (
          <details
            onToggle={(event) => {
              if (!event.currentTarget.open) {
                setShowKey(false);
                setConfirmed(false);
              }
            }}
          >
            <summary>{t("backup")}</summary>
            <p>{t("warning")}</p>
            {owner && (
              <>
                <label>
                  {t("key")}{" "}
                  <input
                    type={showKey ? "text" : "password"}
                    autoComplete="off"
                    value={owner}
                    readOnly
                  />
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={showKey}
                    onChange={(e) => setShowKey(e.target.checked)}
                  />
                  {t("showKey")}
                </label>
                {!session?.legacy && (
                  <>
                    <label>
                      <input
                        type="checkbox"
                        checked={confirmed}
                        onChange={(e) => setConfirmed(e.target.checked)}
                      />
                      {t("confirmKey")}
                    </label>
                    <button
                      type="button"
                      className="btn"
                      disabled={!confirmed}
                      onClick={() =>
                        void act(async () => {
                          const response = data(await api.rotateTeacherKey(owner));
                          const saved = rememberOwner(response.ownerToken);
                          setBackupKey("");
                          setMessage(saved ? t("replaced") : t("replacedTemporary"));
                        })
                      }
                    >
                      {t("replace")}
                    </button>
                  </>
                )}
              </>
            )}
            <label>
              {t("backupKey")}{" "}
              <input
                type="password"
                autoComplete="off"
                value={backupKey}
                onChange={(e) => setBackupKey(e.target.value)}
              />
            </label>
            <button
              type="button"
              className="btn"
              disabled={!backupKey.trim()}
              onClick={() => void act(restoreClasses)}
            >
              {t("restore")}
            </button>
          </details>
        )}
        {classes.length > 0 && (
          <label>
            {t("class")}{" "}
            <select
              value={selected?.id ?? ""}
              onChange={(e) => void act(() => selectClass(e.target.value))}
            >
              <option value="" disabled>
                {t("choose")}
              </option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {selected && (
          <ClassAssignments
            key={selected.id}
            selected={selected}
            owner={owner}
            project={project}
            legacy={!!session?.legacy}
            actions={actions}
            viewResults={viewResults}
            onCreated={async (code) => {
              await selectClass(selected.id);
              setInitialCode(code);
            }}
          />
        )}
      </fieldset>
      {dashboard && mode === "teacher" && (
        <SubmissionResults
          owner={owner}
          dashboard={dashboard}
          setDashboard={setDashboard}
          actions={actions}
        />
      )}
      <StudentAssignment
        key={initialCode}
        initialCode={initialCode}
        project={project}
        visible={mode === "student"}
        actions={actions}
      />
      {message && (
        <p role="status" aria-live="polite">
          {message}
        </p>
      )}
      <p>
        {t("privacy")} {session?.managed ? t("school") : t("aliases")}
      </p>
    </section>
  );
}
