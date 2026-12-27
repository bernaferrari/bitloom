import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Project } from "../../model/types";
import { editor, engine } from "../../state/editor";
import { useStore } from "../../state/store";
import { downloadJson } from "../../state/storage";
import { challengeFrom, makeShareLink, shareInputs, type LinkResult } from "../../state/share";
import { I } from "../icons";
import { shareText, type ShareCopyKey } from "./shareCopy";
import "./share.css";

const canSend = () =>
  typeof navigator !== "undefined" && typeof navigator.share === "function" && typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;

/**
 * The top bar's Share button: one link to copy (or send, on a phone), the file for anything too
 * big for a link, and for teachers a switch that shares the board as an empty challenge.
 */
export function ShareButton({ activity }: { activity?: { project: Project; label: ShareCopyKey } }) {
  const locale = useStore(editor, (s) => s.locale);
  const project = useStore(editor, (s) => activity?.project ?? s.project);
  const [open, setOpen] = useState(false);
  const [asChallenge, setAsChallenge] = useState(false);
  const [prepared, setPrepared] = useState<{ project: Project; challenge: boolean; link: LinkResult } | null>(null);
  const [copied, setCopied] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const id = useId();
  const text = (key: ShareCopyKey, vars?: Record<string, string | number>) => shareText(locale, key, vars);
  const send = useMemo(() => open && canSend(), [open]);

  // Challenges need switches, lights and no clock; say which is missing instead of hiding the option.
  const challenge = useMemo(() => (open && !activity ? challengeFrom(project) : null), [open, project, activity]);
  const challengeOk = !!challenge?.ok;
  // A prepared activity can never fall back to sharing the reference solution.
  const challengeOn = !!activity || (asChallenge && challengeOk);
  const label = text(activity?.label ?? "share");
  // Never offer the previous solution link while generating a student challenge.
  const link = prepared?.project === project && prepared.challenge === challengeOn ? prepared.link : null;

  useEffect(() => {
    setPrepared(null);
    if (!open) return;
    let live = true;
    setCopied(false);
    const inputs = challengeOn ? undefined : shareInputs(project, engine);
    void makeShareLink(project, challengeOn ? "challenge" : "circuit", { inputs }).then((next) => {
      if (live) setPrepared({ project, challenge: challengeOn, link: next });
    });
    return () => {
      live = false;
    };
  }, [open, project, challengeOn]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", outside);
    return () => window.removeEventListener("pointerdown", outside);
  }, [open]);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  const url = link?.ok ? link.url : "";
  const copy = async () => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // No clipboard permission: leave the link selected so ⌘C / long-press copies it.
      field.current?.focus();
      field.current?.select();
      return;
    }
    setCopied(true);
    window.dispatchEvent(new CustomEvent("forge:shared"));
  };
  const sendNative = async () => {
    if (!url) return;
    try {
      await navigator.share({ title: project.name, text: text("sendText", { name: project.name }), url });
      window.dispatchEvent(new CustomEvent("forge:shared"));
    } catch {
      /* dismissed */
    }
  };
  const failure = link && !link.ok ? link.reason : null;

  if (typeof location !== "undefined" && location.protocol === "file:") {
    if (activity) return null;
    return <button type="button" className="cs-share-trigger" aria-label={text("file")} onClick={()=>downloadJson(project)}><I.download size={18} aria-hidden/><span>{text("file")}</span></button>;
  }
  return (
    <div
      ref={root}
      className="cs-share"
      onKeyDown={(event) => {
        if (!open) return;
        event.stopPropagation();
        if (event.key === "Escape") {
          event.preventDefault();
          close();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className={activity ? "btn primary" : "cs-share-trigger"}
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        aria-haspopup="dialog"
        onClick={() => setOpen(!open)}
      >
        <I.share size={18} aria-hidden />
        <span>{label}</span>
      </button>
      {open && (
        <section id={id} className="cs-share-panel" role="dialog" aria-labelledby={`${id}-title`}>
          <h2 id={`${id}-title`} className="cs-share-title">
            {activity ? label : text("shareTitle")}
          </h2>
          {failure ? (
            <p className="cs-share-too-big" role="status">
              {text(failure)}
            </p>
          ) : (
            <>
              <div className="cs-share-link">
                <label className="cs-share-sr" htmlFor={`${id}-url`}>
                  {text("link")}
                </label>
                <input
                  ref={field}
                  id={`${id}-url`}
                  className="cs-share-url"
                  readOnly
                  value={url || text("making")}
                  aria-busy={!link}
                  onFocus={(event) => event.currentTarget.select()}
                />
                <button type="button" className={send ? "btn cs-share-copy" : "btn primary cs-share-copy"} disabled={!url} data-copied={copied || undefined} onClick={() => void copy()}>
                  {copied ? <I.check size={16} aria-hidden /> : <I.copy size={16} aria-hidden />}
                  <span aria-live="polite">{copied ? text("copied") : text("copy")}</span>
                </button>
              </div>
              {send && (
                <button type="button" className="btn primary cs-share-send" disabled={!url} onClick={() => void sendNative()}>
                  <I.share size={16} aria-hidden />
                  <span>{text("send")}</span>
                </button>
              )}
              <p className="cs-share-hint">{challengeOn ? text("challengeLinkHint") : text("linkHint")}</p>
              {challengeOn && url && <a className="cs-share-preview" href={url}>{text("previewChallenge")} <I.arrowRight size={15} aria-hidden /></a>}
            </>
          )}
          {!activity && (
            <>
              <div className="cs-share-rule" aria-hidden />
              <button
                type="button"
                role="switch"
                className="cs-share-option"
                aria-checked={challengeOn}
                disabled={!challengeOk}
                aria-describedby={`${id}-challenge`}
                onClick={() => setAsChallenge(!asChallenge)}
              >
                <span className="cs-share-option-text">
                  <span>{text("challenge")}</span>
                  <span id={`${id}-challenge`} className="cs-share-option-hint">
                    {challenge && !challenge.ok ? text(challenge.reason) : text("challengeHint")}
                  </span>
                </span>
                <span className="cs-share-switch" aria-hidden />
              </button>
              <button type="button" className={failure === "tooBig" ? "btn primary cs-share-file" : "cs-share-option cs-share-file"} onClick={() => downloadJson(project)}>
                <I.download size={18} aria-hidden />
                <span className="cs-share-option-text">
                  <span>{text("file")}</span>
                  {!failure && <span className="cs-share-option-hint">{text("fileHint")}</span>}
                </span>
              </button>
            </>
          )}
        </section>
      )}
    </div>
  );
}
