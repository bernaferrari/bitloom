import { lazy, Suspense, useMemo, useRef, useState } from "react";
import { editor, emptyProject, loadProject } from "../state/editor";
import { loadStored, saveDraft } from "../state/storage";
import { useStore } from "../state/store";
import { SiteHeader } from "../ui/AppNav";
import { I } from "../ui/icons";
import { advance, earnedChips, goalMet, makeExaminer, reusableChips } from "./checks";
import { addFeedback, focusFeedback } from "./feedback";
import { forwardingLabel, initialForwarding } from "./forwarding";
import { FeedbackDialog, FeedbackPanel } from "./feedbackPanel";
import { instances } from "./hardware";
import { PATH_ID, stageName, stages, isStage, type PathProject, type Stage } from "./path";
import { readEvidence, readPath } from "./record";
import { language } from "./words";
import { Mission } from "./Mission";
import "./computerPath.css";

const Processor = lazy(() => import("./Processor"));

export default function ComputerPath() {
  const locale = useStore(editor, (s) => s.locale);
  const requested = useStore(editor, (s) => s.campaignStage);
  const [project, setProject] = useState(readPath);
  const id =
    isStage(requested) && project.circuits[requested] ? requested : project.computerPath.current;
  const [examine] = useState(() => makeExaminer());
  const checks = useMemo(() => examine(project), [project, examine]);
  const [unlocked, setUnlocked] = useState<Stage>();
  const file = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState(false);
  const [reading, setReading] = useState(false);
  const [returned, setReturned] = useState<PathProject>();
  const note = project.computerPath.feedback;
  const [revision, setRevision] = useState(0);
  const words = language(locale);
  const name = (key: Stage) => stageName(key, locale);
  const passed = (key: Stage) => checks.get(key)?.pass && goalMet(project, key);
  const finished = !!project.computerPath.finished && stages.every(passed);
  const forwarding =
    finished && requested === "forwarding" && !!project.computerPath.processor?.forwarding;
  const processor = finished && (forwarding || requested === "processor");
  const completed = (key: Stage) => (key === "computer" ? finished : passed(key));
  const blocked = stages.find((key) => project.circuits[key] && !completed(key));
  const completedCount = stages.filter(completed).length;
  const save = (next: PathProject) => {
    const updated = { ...next, updatedAt: Date.now() };
    setProject(updated);
    saveDraft(updated);
  };
  function go(key: Stage, next = project) {
    if (!next.circuits[key]) return;
    save({
      ...next,
      computerPath: { ...next.computerPath, current: key, inProcessor: false, inForwarding: false },
    });
    setUnlocked(!project.circuits[key] ? id : undefined);
    editor.set({ campaignStage: key });
  }
  function openForwarding() {
    const lab = project.computerPath.processor;
    if (!finished || !lab) return;
    save({
      ...project,
      computerPath: {
        ...project.computerPath,
        current: "computer",
        inProcessor: true,
        inForwarding: true,
        processor: { ...lab, forwarding: lab.forwarding ?? initialForwarding() },
      },
    });
    editor.set({ campaignStage: "forwarding" });
  }
  function openProcessor() {
    if (!finished) return;
    save({
      ...project,
      computerPath: {
        ...project.computerPath,
        current: "computer",
        inProcessor: true,
        inForwarding: false,
      },
    });
    editor.set({ campaignStage: "processor" });
  }
  function restore(next: PathProject, keep = false) {
    if (!keep && loadStored(PATH_ID) && !window.confirm(words("replace"))) return;
    if (!keep) setRevision((n) => n + 1);
    setReturned(undefined);
    setUnlocked(undefined);
    save(next);
    editor.set({
      campaignStage: next.computerPath.inForwarding
        ? "forwarding"
        : next.computerPath.inProcessor
          ? "processor"
          : next.computerPath.current,
    });
    file.current?.closest(".cs-path")?.scrollTo(0, 0);
  }
  async function resumeFile(input: File) {
    setFileError(false);
    setReading(true);
    try {
      const review = await readEvidence(input);
      if (!file.current) return;
      const imported = focusFeedback(review.project, review.checks);
      if (imported.computerPath.feedback && loadStored(PATH_ID)) setReturned(imported);
      else restore(imported);
    } catch {
      setFileError(true);
    } finally {
      setReading(false);
    }
  }
  function proceed() {
    const next = advance(project, id, checks);
    if (next === project) return;
    go(next.computerPath.current, next);
    if (id === "computer") document.querySelector(".cs-path")?.scrollTo(0, 0);
  }
  const chips = earnedChips(project, checks);
  const design = () => {
    const blank = emptyProject();
    loadProject({ ...blank, circuits: { ...reusableChips(project, checks), ...blank.circuits } });
  };
  const resume = blocked ?? (isStage(project.main) ? project.main : "not");
  return (
    <div className="cs-path">
      <SiteHeader section="learn" />
      <div className="cs-path-shell">
        <aside className="cs-path-rail">
          <header>
            <I.chip size={20} aria-hidden />
            <b>{words("goal")}</b>
          </header>
          <div className="cs-path-meter">
            <progress value={completedCount} max={stages.length} aria-label={words("checks")} />
            <span>
              {completedCount} / {stages.length}
            </span>
          </div>
          <nav aria-label={words("current")}>
            {stages.map((key, i) => {
              const ready = !!project.circuits[key];
              const count = processor
                ? key === "word"
                  ? 8
                  : 8 * instances({ ...project, main: "word" }, key)
                : instances(project, key);
              const passed = completed(key);
              const broken =
                ready &&
                !passed &&
                (key !== project.main || (checks.get(key)?.open === 0 && !checks.get(key)?.pass));
              return (
                <button
                  key={key}
                  data-stage={key}
                  data-broken={broken || undefined}
                  data-complete={passed || undefined}
                  aria-current={!processor && id === key ? "step" : undefined}
                  disabled={!ready}
                  onClick={() => go(key)}
                >
                  <span>
                    {passed ? <I.check size={15} /> : broken ? "!" : String(i + 1).padStart(2, "0")}
                  </span>
                  {name(key)}
                  {!ready ? (
                    <I.lock size={14} aria-hidden />
                  ) : (
                    <small>{count > 0 ? "×" + count : ""}</small>
                  )}
                </button>
              );
            })}
            {finished && (
              <button
                onClick={openProcessor}
                data-processor=""
                aria-current={processor && !forwarding ? "step" : undefined}
              >
                <span>
                  <I.chip size={15} />
                </span>
                RV32I <small>32 bit</small>
              </button>
            )}
            {finished && project.computerPath.processor?.forwarding && (
              <button
                onClick={openForwarding}
                data-forwarding=""
                aria-current={forwarding ? "step" : undefined}
              >
                <span>
                  <I.route size={15} aria-hidden />
                </span>
                {forwardingLabel(locale)}
              </button>
            )}
          </nav>
          <div className="cs-path-exits">
            {resume !== id && (
              <button onClick={() => go(resume)}>
                <I.play size={16} />
                {words("resume")} · {name(resume)}
              </button>
            )}
            <input
              hidden
              type="file"
              ref={file}
              accept=".json,application/json"
              aria-label={words("import")}
              onChange={(e) => {
                const input = e.currentTarget.files?.[0];
                e.currentTarget.value = "";
                if (input) void resumeFile(input);
              }}
            />
            <button disabled={reading} onClick={() => file.current?.click()}>
              <I.upload />
              {words("import")}
            </button>
            {fileError && <p role="alert">{words("invalidFile")}</p>}
            <button onClick={() => editor.set({ screen: "course" })}>
              <I.book />
              {words("syllabus")}
            </button>
            <button onClick={design}>
              <I.plus />
              {words(Object.keys(chips).length ? "design" : "new")}
            </button>
          </div>
        </aside>
        <div data-path-activity="">
          {returned?.computerPath.feedback && (
            <FeedbackDialog
              current={project}
              locale={locale}
              note={returned.computerPath.feedback}
              keep={() =>
                restore(
                  focusFeedback(addFeedback(project, returned.computerPath.feedback!), checks),
                  true,
                )
              }
              replace={() => restore(returned)}
              close={() => setReturned(undefined)}
            />
          )}
          {note && (
            <FeedbackPanel
              locale={locale}
              note={note}
              here={note.target === (forwarding ? "forwarding" : processor ? "processor" : id)}
              locked={(note.target === "forwarding" || note.target === "processor") && !finished}
              jump={() =>
                note.target === "forwarding"
                  ? openForwarding()
                  : note.target === "processor"
                    ? openProcessor()
                    : go(note.target)
              }
              respond={(response) =>
                save({
                  ...project,
                  computerPath: { ...project.computerPath, feedback: { ...note, response } },
                })
              }
            />
          )}
          {processor ? (
            <Suspense
              fallback={
                <main className="cs-path-main" aria-busy="true">
                  {words("processor")}…
                </main>
              }
            >
              <Processor
                key={revision}
                project={project}
                words={words}
                save={save}
                {...{ forwarding, openForwarding, openProcessor }}
              />
            </Suspense>
          ) : (
            <Mission
              key={revision + id}
              {...{ id, project, checks, words, locale, save, proceed, openProcessor }}
              revisit={(key) => go(key)}
              unlocked={
                unlocked && stages[stages.indexOf(unlocked) + 1] === id ? unlocked : undefined
              }
              blocked={
                blocked && stages.indexOf(blocked) < stages.indexOf(id) ? blocked : undefined
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
