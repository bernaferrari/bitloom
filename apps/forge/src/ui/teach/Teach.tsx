import { StudentWork } from "../../campaign/StudentWork";
import { TEACH_COPY } from "./teachCopy";
import { lazy, Suspense, useMemo } from "react";
import { buildHalfAdder } from "../../game/examples";
import { editor, emptyProject, loadProject } from "../../state/editor";
import { useStore } from "../../state/store";
import { isConfigured } from "../../net/api";
import { AppHeader } from "../AppNav";
import { openForgeFile } from "../share/ShareNotice";
import { ShareButton } from "../share/SharePopover";
import { LiveBoard } from "../LiveBoard";
import "../help/docs.css";
import "./teach.css";

const ClassroomPanel = lazy(() => import("../../classroom/ClassroomPanel"));

export function Teach() {
  const locale = useStore(editor, (state) => state.locale),
    project = useStore(editor, (state) => state.project);
  const example = useMemo(() => buildHalfAdder(locale), [locale]);
  const localFile = typeof location !== "undefined" && location.protocol === "file:";
  const t = (key: keyof typeof TEACH_COPY) => TEACH_COPY[key][locale];
  const configured = isConfigured();
  return (
    <div className="cs-doc-page">
      <AppHeader current="teach" />
      <main className="cs-doc-main cs-teach">
        <header className="cs-teach-start">
          <div className="cs-doc-hero">
            <p className="cs-doc-eyebrow">{t("eyebrow")}</p>
            <h1>{t("heading")}</h1>
            <p>{t("question")}</p>
            {!localFile && <ShareButton activity={{ project: example, label: "shareAdder" }} />}
            <div className="cs-doc-actions">
              <button className={localFile ? "btn primary" : "btn"} onClick={openForgeFile}>
                {t("open")}
              </button>
              <button className="btn" onClick={() => loadProject(emptyProject())}>
                {t("blank")}
              </button>
            </div>
          </div>
          <LiveBoard locale={locale} />
        </header>
        <StudentWork locale={locale} />
        <section className="cs-doc-section">
          <h2>{t("classroom")}</h2>
          {!configured && (
            <div className="cs-doc-note">
              <strong>{t("local")}</strong>
              <p>{t("localIntro")}</p>
              {!!project.circuits[project.main]?.parts.length && (
                <div className="cs-doc-actions">
                  <ShareButton />
                  <span>
                    {t("current")} · {project.name}
                  </span>
                </div>
              )}
            </div>
          )}
          {configured && (
            <Suspense fallback={<p role="status">{t("connecting")}</p>}>
              <ClassroomPanel />
            </Suspense>
          )}
        </section>

        <section className="cs-doc-section">
          <h2>{t("prepare")}</h2>
          <ol className="cs-doc-steps">
            <li>
              <strong>{t("board")}</strong>
              {t("boardBody")}
            </li>
            <li>
              <strong>{t("test")}</strong>
              {t("testBody")}
            </li>
            <li>
              <strong>{t("share")}</strong>
              {t("shareBody")}
            </li>
          </ol>
        </section>
        <section className="cs-doc-section">
          <h2>{t("tools")}</h2>
          <div className="cs-doc-cards">
            <article className="cs-doc-card">
              <h3>{t("grading")}</h3>
              <p>{t("gradingBody")}</p>
            </article>
            <article className="cs-doc-card">
              <h3>{t("importTitle")}</h3>
              <p>{t("importBody")}</p>
            </article>
            <article className="cs-doc-card">
              <h3>{t("live")}</h3>
              <p>{t("liveBody")}</p>
            </article>
            <article className="cs-doc-card">
              <h3>{t("privacy")}</h3>
              <p>{t("privacyBody")}</p>
            </article>
          </div>
        </section>
        <section className="cs-doc-section cs-doc-note">
          <h2>{t("learning")}</h2>
          <p>{t("learningBody")}</p>
          <button className="btn" onClick={() => editor.set({ screen: "help" })}>
            {t("help")}
          </button>
        </section>
      </main>
    </div>
  );
}
