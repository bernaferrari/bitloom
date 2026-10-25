import "./classroom.css";
import { useState } from "react";
import { editor, loadProject } from "../state/editor";
import { useStore } from "../state/store";
import { grade, specFromBoard } from "./gradeCore";
import * as api from "../net/api";
import type { Project } from "../model/types";

const OWNER_KEY = "forge:classroom-owner";
const storedOwner = () => { try { return localStorage.getItem(OWNER_KEY) ?? ""; } catch { return ""; } };
const download = (text: string, name: string) => {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a"); link.href = url; link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
};
const projectFrom = (board: api.BoardPayload, name: string): Project => ({ id: `assignment-${crypto.randomUUID()}`, main: board.root, circuits: board.circuits, name, updatedAt: Date.now() });

/** Real classroom actions; local-only deployments keep their existing share-link workflow. */
export default function ClassroomPanel() {
  const state = useStore(editor, value => value), [owner, setOwner] = useState(storedOwner);
  const [mode, setMode] = useState<"teacher" | "student">(() => new URLSearchParams(location.search).has("assignment") ? "student" : "teacher");
  const [classes, setClasses] = useState<api.ClassInfo[]>([]), [selected, setSelected] = useState<api.ClassDetail | null>(null);
  const [className, setClassName] = useState(""), [title, setTitle] = useState(""), [instructions, setInstructions] = useState("");
  const [due, setDue] = useState(""), [showResults, setShowResults] = useState(true);
  const [code, setCode] = useState(() => new URLSearchParams(location.search).get("assignment") ?? ""), [name, setName] = useState("");
  const [assignment, setAssignment] = useState<api.AssignmentView | null>(null), [dashboard, setDashboard] = useState<api.Dashboard | null>(null);
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const act = async (work: () => Promise<void>) => { if (busy) return; setBusy(true); setMessage(""); try { await work(); } catch (error) { setMessage(error instanceof Error ? error.message : String(error)); } finally { setBusy(false); } };
  const data = <T,>(result: api.ApiResult<T>): T => { if (!result.ok) throw new Error(api.describeFailure(result)); return result.data; };
  const refreshClasses = async (token = owner) => setClasses(data(await api.listClasses(token)).classes);
  const selectClass = async (id: string) => setSelected(data(await api.getClass(id, owner)));
  const assignmentLink = (value: string) => { const url = new URL(location.href); url.searchParams.set("assignment", value); url.hash = "#/teach"; return url.href; };
  if (!api.isConfigured()) return <section className="insp-section cs-classroom"><h2>Classroom</h2><p>This installation saves work locally. Use a challenge share link to distribute a board without a server. Class rosters, submissions and verified results require the Forge server.</p></section>;
  return <section className="insp-section cs-classroom" aria-label="Classroom">
    <p>Make an assignment from the board you have open. Students build, check and submit; you see their latest result.</p>
    <div className="cs-classroom-modes" role="group" aria-label="Classroom role">
      <button type="button" className={mode === "teacher" ? "btn primary" : "btn"} aria-pressed={mode === "teacher"} onClick={() => setMode("teacher")}>Teach a class</button>
      <button type="button" className={mode === "student" ? "btn primary" : "btn"} aria-pressed={mode === "student"} onClick={() => setMode("student")}>Join an assignment</button>
    </div>
    <fieldset disabled={busy} hidden={mode !== "teacher"}><legend>For teachers</legend>
      <label>Class name <input value={className} maxLength={60} onChange={e => setClassName(e.target.value)} /></label>
      <button type="button" className="btn" disabled={!className.trim()} onClick={() => void act(async () => {
        const result = data(await api.createClass(className, owner || undefined)); const token = result.ownerToken ?? owner;
        if (result.ownerToken) { localStorage.setItem(OWNER_KEY, token); setOwner(token); }
        await refreshClasses(token); setSelected(data(await api.getClass(result.class.id, token))); setMessage("Class created. Your teacher key is saved only in this browser; keep a private backup.");
      })}>Create class</button>
      {owner && <><button type="button" className="btn" onClick={() => void act(() => refreshClasses())}>Refresh my classes</button><details><summary>Teacher key backup</summary><p>Anyone with this key can read your students’ submissions. Keep it private.</p><label>Teacher key <input type="password" autoComplete="off" value={owner} onChange={e => { setOwner(e.target.value); localStorage.setItem(OWNER_KEY, e.target.value); }} /></label></details></>}
      {classes.length > 0 && <label>Class <select value={selected?.id ?? ""} onChange={e => void act(() => selectClass(e.target.value))}><option value="" disabled>Choose class</option>{classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}
      {selected && <><h3>{selected.name}</h3><p>Join code: <strong>{selected.joinCode}</strong> · {selected.students} students</p>
        <label>Assignment title <input value={title} maxLength={80} onChange={e => setTitle(e.target.value)} /></label>
        <label>Instructions <textarea value={instructions} maxLength={4000} onChange={e => setInstructions(e.target.value)} /></label>
        <label>Due date (optional, your local time) <input type="datetime-local" value={due} onChange={e => setDue(e.target.value)} /></label>
        <label><input type="checkbox" checked={showResults} onChange={e => setShowResults(e.target.checked)} />Show results immediately</label>
        <p>The current board is the reference solution. Inputs and outputs become the starter; all other parts are removed. Tests cover every input combination up to 8 bits, then a deterministic sample. Clocked circuits need the CLI grader.</p>
        <button type="button" className="btn" disabled={!title.trim()} onClick={() => void act(async () => {
          const prepared = specFromBoard(state.project); if (!prepared.ok) throw new Error(`Cannot generate this assignment (${prepared.reason}). Use labelled switches/numbers and connected lights/probes in a combinational circuit.`);
          const main = prepared.project.circuits[prepared.project.main]!;
          const boundary = main.parts.filter(p => ["switch", "button", "number", "led", "probe"].includes(p.kind));
          const starter = { root: main.id, circuits: { [main.id]: { ...main, parts: boundary.map(p => ({ ...p, locked: true })), wires: [], notes: [] } } };
          const result = data(await api.createAssignment(selected.id, owner, { title: title.trim(), instructions, starter, locked: boundary.map(p => p.id), spec: prepared.spec, due: due ? new Date(due).getTime() : null, showResults }));
          await selectClass(selected.id); setCode(result.code); setMessage(`Assignment ready: ${assignmentLink(result.code)}`);
        })}>Create assignment from current board</button>
        <ul>{selected.assignments.map(a => <li key={a.code}><a href={assignmentLink(a.code)}>{a.title}</a> · {a.submitted} submitted <button type="button" className="btn" onClick={() => void act(async () => setDashboard(data(await api.getSubmissions(a.code, owner))))}>View results</button></li>)}</ul>
      </>}
    </fieldset>
    {dashboard && mode === "teacher" && <section><h3>{dashboard.assignment.title}: results</h3><button type="button" className="btn" disabled={busy} onClick={() => void act(async () => download(data(await api.exportSubmissionsCsv(dashboard.assignment.code, owner)), `${dashboard.assignment.code}.csv`))}>Download CSV</button><table><thead><tr><th>Student</th><th>Score</th><th>Attempts</th><th>Verification</th><th>Board</th></tr></thead><tbody>{dashboard.rows.map(row => <tr key={row.sid}><td>{row.name}</td><td>{row.result ? `${row.result.score}/${row.result.maxScore}` : "Not submitted"}</td><td>{row.count}</td><td>{row.at === null ? "—" : row.verified ? "Server checked" : "Unverified"}</td><td>{row.at !== null && <button type="button" className="btn" disabled={busy} onClick={() => void act(async () => { const submission = data(await api.getSubmission(dashboard.assignment.code, row.sid, owner)); loadProject(projectFrom(submission.project, `${row.name} — ${dashboard.assignment.title}`)); setMessage("Submission opened as a local copy. Return to the editor to inspect it."); })}>Open copy</button>}</td></tr>)}</tbody></table></section>}
    <fieldset disabled={busy} hidden={mode !== "student"}><legend>For students</legend>
      <label>Assignment or class code <input value={code} maxLength={8} onChange={e => setCode(e.target.value.toUpperCase().trim())} /></label>
      <label>Your display name <input value={name} maxLength={24} onChange={e => setName(e.target.value)} autoComplete="nickname" /></label>
      <button type="button" className="btn" disabled={!code.trim()} onClick={() => void act(async () => {
        if (code.length === 6) { const joined = data(await api.joinClass(code, name)); setMessage(`${joined.class.name}: ${joined.assignments.map(a => `${a.title} (${a.code})`).join(", ") || "No assignments yet"}`); return; }
        const value = data(await api.getAssignment(code)); setAssignment(value); setMessage(value.mine ? `Your latest attempt is saved (${value.mine.count} attempts).` : "Assignment loaded. Open the starter to begin.");
      })}>Load assignment / join class</button>
      {assignment && <><h3>{assignment.title}</h3><p>{assignment.instructions}</p><p>{assignment.due ? `Due ${new Date(assignment.due).toLocaleString()}` : "No due date"} · {assignment.open ? "Open for submissions" : "Closed"}</p>
        <button type="button" className="btn" onClick={() => { loadProject(projectFrom(assignment.starter, assignment.title)); setMessage("Starter opened as a new local board. Return to the editor, build your solution, then come back to check and submit."); }}>Open starter as new board</button>
        <button type="button" className="btn" onClick={() => { const result = grade(state.project, assignment.spec, { locked: assignment.locked, starter: projectFrom(assignment.starter, assignment.title) }); setMessage(result.error ? `Cannot check this board: ${result.error}` : `${result.score}/${result.maxScore} checks passed${result.lockedBroken?.length ? "; restore the locked inputs and outputs" : ""}. ${result.tests.filter(t => !t.pass).slice(0, 3).map(t => `${t.name}: expected ${JSON.stringify(t.expect)}, got ${JSON.stringify(t.got)}`).join("; ")}`); }}>Check current board</button>
        <button type="button" className="btn" disabled={!name.trim() || !assignment.open} onClick={() => void act(async () => { const claimed = grade(state.project, assignment.spec, { locked: assignment.locked, starter: projectFrom(assignment.starter, assignment.title) }); const result = data(await api.submitAssignment(assignment.code, name, { root: state.project.main, circuits: state.project.circuits }, claimed)); setMessage(result.submission.resultHidden ? "Submitted. Your teacher will release results later." : `Submitted. ${result.submission.verified ? "Server checked" : "Unverified"}: ${result.submission.result?.score ?? "—"}/${result.submission.result?.maxScore ?? "—"}.`); })}>Submit current board</button>
      </>}
    </fieldset>
    {message && <p role="status" aria-live="polite">{message}</p>}
    <p>Privacy: display names and submitted boards are stored on the configured server. Teacher keys stay in this browser. Use aliases if your class requires them. Clearing browser storage changes your student identity.</p>
  </section>;
}
