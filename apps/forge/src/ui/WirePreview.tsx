import type { ConnectionAssessment, ConnectionPort } from "../model/connection";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import {
  connectionMessage,
  connectionPortDescription,
  connectionSummary,
  connectionText,
  connectionTone,
} from "./connectionCopy";
import { I } from "./icons";
import "./wirePreview.css";

export interface WirePreviewState {
  waiting?: boolean;
  from: ConnectionPort | null;
  assessment: ConnectionAssessment | null;
  replacedDrivers: ConnectionPort[];
  /** The grabbed endpoint of an existing wire; `from` remains its stationary anchor. */
  reattach?: { held: ConnectionPort | null };
}
export function WirePreview({ state }: { state: WirePreviewState }) {
  const locale = useStore(editor, (value) => value.locale);
  const { from, assessment, replacedDrivers, reattach } = state;
  const tone = connectionTone(assessment);
  const held = reattach ? reattach.held : from;
  const moveTitle = connectionText(locale, !reattach?.held ? "moveEnd" : reattach.held.pin.dir === "in" ? "moveInput" : "moveOutput");
  const choose = connectionText(locale, from?.pin.dir === "in" ? "chooseOutput" : "chooseInput");
  const title = !assessment
    ? reattach ? moveTitle : choose
    : !assessment.ok
      ? connectionText(locale, "invalid")
      : assessment.status === "already-connected"
        ? connectionText(locale, "already")
        : state.waiting
          ? connectionText(locale, assessment.status === "replace" ? "tapReplace" : "tapConnect")
          : connectionText(locale, assessment.status === "replace" ? "replace" : reattach ? "reconnect" : "release");
  return (
    <div
      className="cs-wire-preview"
      role="status"
      aria-label={connectionText(locale, "region")}
      data-wire-status={assessment?.status ?? "dragging"}
      data-wire-tone={tone}
      data-wire-mode={reattach ? "reattach" : "new"}
      data-wire-origin={held ? `${held.ref.part}:${held.ref.pin}` : undefined}
      data-wire-target={
        assessment?.b ? `${assessment.b.ref.part}:${assessment.b.ref.pin}` : undefined
      }
    >
      <strong>
        {tone === "invalid" ? (
          <I.x size={16} aria-hidden="true" />
        ) : tone === "replace" ? (
          <I.reset size={16} aria-hidden="true" />
        ) : (
          <I.wire size={16} aria-hidden="true" />
        )}
        {title}
      </strong>
      <span className="cs-wire-preview-ports">
        {reattach?.held && assessment?.b
          ? `${connectionPortDescription(locale, reattach.held)} → ${connectionPortDescription(locale, assessment.b)}`
          : assessment
          ? connectionSummary(locale, assessment)
          : held
            ? connectionPortDescription(locale, held)
            : ""}
      </span>
      {reattach && !assessment && from && <span>{connectionText(locale, "fixed", { port: connectionPortDescription(locale, from) })} {choose}</span>}
      {assessment && (!assessment.ok || assessment.status === "replace") && (
        <span>{connectionMessage(locale, assessment, replacedDrivers)}</span>
      )}
      {reattach && <small>{connectionText(locale, "originalRoute")}</small>}
      <small>{connectionText(locale, "cancel")}</small>
    </div>
  );
}
