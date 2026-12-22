import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { observePicture, picturePattern } from "../game/pictureActivity";
import { pictureText } from "../game/pictureCopy";
import { changeKind, editor, engine } from "../state/editor";
import { drawPicture, openPictureShader, openSavedPicture, predictPicture, startPictureExperiment, updatePictureActivity } from "../state/pictureActivity";
import { useStore } from "../state/store";
import { experimentStore } from "../state/experiments";
import { loadStored } from "../state/storage";
import { workspaceExamples } from "../state/starter";
import { DEFAULT_PICTURE_GUIDE, pictureGuidePreferences, setPictureGuidePreference } from "../state/pictureGuide";
import { I } from "./icons";
import "./picturePanel.css";

const RULES = ["xor", "and", "or", "nand", "nor", "xnor"] as const;

export function PicturePanel({ inline = false, partId }: { inline?: boolean; partId?: string } = {}) {
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const selection = useStore(editor, (s) => s.selection);
  const experiment = useStore(experimentStore, (s) => s.session?.projectId);
  const activity = project.pictureActivity;
  if (!activity || activity.version !== 1 || experiment === project.id) return null;
  // The optional prediction starts from XOR. A different gate is already an exploration.
  if (activity.stage === "predict" && project.circuits[activity.compute]?.parts.find(
    part => part.id === activity.shader
  )?.kind !== "xor") return null;
  // Contextual inspection owns the space. Shader guidance joins that inspector instead of covering it.
  if (inline ? active !== activity.compute || partId !== activity.shader || !selection.includes(partId) : selection.length > 0) return null;
  return <PictureGuide key={project.id} inline={inline} />;
}

function PictureGuide({ inline }: { inline: boolean }) {
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const locale = useStore(editor, (s) => s.locale);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const activity = project.pictureActivity!;
  // References are device-local. Shared/imported projects may not carry their saved originals.
  const hasBaseline = useMemo(() => !!(activity.baseline && loadStored(activity.baseline)), [activity.baseline]);
  const hasOrigin = useMemo(() => !!(activity.origin && loadStored(activity.origin)), [activity.origin]);
  const preference = useStore(pictureGuidePreferences, (state) => state.entries.get(project.id) ?? DEFAULT_PICTURE_GUIDE);
  const guess = preference.draft ?? activity.prediction ?? null;
  const expanded = preference.expanded;
  const [saveError, setSaveError] = useState(false);
  const restoreButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusAfterChange = useRef<"restore" | "body" | null>(null);
  const ruleId = useId();
  const bodyId = useId();
  const choiceHintId = useId();
  const t = (key: Parameters<typeof pictureText>[1], vars?: Record<string, string | number>) => pictureText(locale, key, vars);
  const frame = observePicture(project, engine);
  const target = picturePattern("and");
  const shader = project.circuits[activity.compute]?.parts.find((part) => part.id === activity.shader);
  const available = !!project.circuits[activity.compute] && !!project.circuits[project.main]?.parts.some((part) => part.id === activity.display && part.kind === "screen");
  const inside = active === activity.compute;
  const act = (action: () => boolean) => setSaveError(!action());
  useEffect(() => {
    if (activity.stage === "observe" && frame.matches) setSaveError(!updatePictureActivity({ stage: "create" }));
  }, [activity.stage, frame.matches]);
  // Older saves used "finished" to mean dismissal. Reopening offers a next step, never credit.
  const stage = activity.stage === "finished" ? activity.prediction ? "edit" : "predict" : activity.stage;
  const title = stage === "predict" ? "predict" : stage === "create" ? "create" : stage === "observe" && !frame.complete ? "drawing" : "edit";
  const present = (next: boolean) => {
    focusAfterChange.current = next ? "body" : "restore";
    setPictureGuidePreference(project.id, { expanded: next });
  };
  useLayoutEffect(() => {
    if (focusAfterChange.current === "restore" && !expanded) restoreButton.current?.focus();
    if (focusAfterChange.current === "body" && expanded) heading.current?.focus();
    focusAfterChange.current = null;
  }, [expanded]);
  return (
    <section className={`cs-picture-panel${inline ? " cs-picture-inline" : ""}`} aria-label={t("title")} data-picture-stage={activity.stage} data-picture-written={frame.written} data-picture-guide={expanded ? "expanded" : "compact"}>
      <button ref={restoreButton} type="button" className="cs-picture-restore" hidden={expanded} aria-label={t("resume")} aria-expanded={false} aria-controls={bodyId} onClick={() => present(true)}>
        <I.sparkle size={18} aria-hidden="true" /><span><strong>{t("title")}</strong><small>{t("optional")}</small></span><I.chevron size={16} aria-hidden="true" />
      </button>
      <div id={bodyId} className="cs-picture-body" hidden={!expanded} onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); event.stopPropagation(); present(false); }
      }}>
      <header><div><span>{t("optional")}</span><h2 ref={heading} tabIndex={-1}>{t(title)}</h2></div><button type="button" className="cs-picture-minimize" aria-label={t("minimize")} title={t("minimize")} onClick={() => present(false)}><I.minus size={18} aria-hidden="true" /></button></header>
      {!available ? <p role="status">{t("missing")}</p> : stage === "predict" ? (
        <>
          <fieldset className="cs-picture-prediction">
            <legend>{t("question")}</legend>
            <div>
              {(["fewer", "same", "more"] as const).map((choice) => (
                <label key={choice} data-checked={guess === choice}>
                  <input type="radio" name="picture-prediction" value={choice} checked={guess === choice} onChange={() => {
                    setPictureGuidePreference(project.id, { draft: choice });
                    // A draft needs a stable project ID across reloads. Graduate the
                    // untouched example to a saved document without adding an edit.
                    if (workspaceExamples.has(project)) editor.set({ project: { ...project } });
                  }} />
                  {t(choice)}
                </label>
              ))}
            </div>
          </fieldset>
          <button type="button" className="btn primary" disabled={!guess} aria-describedby={!guess ? choiceHintId : undefined} onClick={() => guess && act(() => predictPicture(guess))}>{t("test")}</button>
          {!guess && <p id={choiceHintId} className="cs-picture-choice-hint">{t("choiceHint")}</p>}
        </>
      ) : (
        <>
          <p role="status">{stage === "create" ? t("learned", { n: target.filter(Boolean).length, before: picturePattern("xor").filter(Boolean).length }) : stage === "observe" ? t(frame.complete ? "different" : "progress", { n: frame.written }) : t("editHint")}</p>
          {inside && shader && RULES.some((rule) => rule === shader.kind) && (
            <div className="cs-picture-rule">
              <label htmlFor={ruleId}>{t("rule")}</label>
              <select id={ruleId} value={shader.kind} onChange={(event) => changeKind(shader.id, event.target.value)}>
                {RULES.map((rule) => <option key={rule} value={rule}>{rule.toUpperCase()}</option>)}
              </select>
            </div>
          )}
          {inside ? <button type="button" className="btn primary" onClick={() => act(drawPicture)}>{t("draw")}</button> : (
            <button type="button" className="btn primary" onClick={() => act(openPictureShader)}>{t("open")}</button>
          )}
        </>
      )}
      <button type="button" className="btn ghost cs-picture-explore" onClick={() => present(false)}>{t("finish")}</button>
      <details className="cs-picture-details">
        <summary>{t("details")}</summary>
        {stage !== "predict" && <>
          <div className="cs-picture-target" role="img" aria-label={t("target")}>
            {target.map((color, index) => <span key={index} data-color={color} />)}
          </div>
          <p>{t("target")}</p>
          {activity.prediction && <p>{t("guess", { guess: t(activity.prediction) })}</p>}
          {stage === "create" && <p>{t("createHint")}</p>}
        </>}
        {hasBaseline && <button type="button" className="btn ghost" onClick={() => act(() => openSavedPicture(activity.baseline!))}>{t("original")}</button>}
        {hasOrigin && <button type="button" className="btn ghost" onClick={() => act(() => openSavedPicture(activity.origin!))}>{t("first")}</button>}
        {stage === "create" && <><p>{t("optimizeHint")}</p><button type="button" className="btn ghost" onClick={() => act(() => startPictureExperiment("smaller"))}>{t("optimize")}</button></>}
      </details>
      {saveError && <p role="alert">{t("storage")}</p>}
      </div>
    </section>
  );
}
