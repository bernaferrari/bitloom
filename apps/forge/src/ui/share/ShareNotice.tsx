import { useId } from "react";
import { editor, loadProject, toast } from "../../state/editor";
import { useStore } from "../../state/store";
import { readProject, shareView } from "../../state/share";
import { dismissShareNotice } from "../../state/shareSession";
import { editorChromeCopy } from "../editorChromeCopy";
import { I } from "../icons";
import { useModalDialog } from "../useModalDialog";
import { shareText, type ShareCopyKey } from "./shareCopy";
import "./share.css";

const NOTICE: Record<"malformed" | "tooBig" | "newer", [ShareCopyKey, ShareCopyKey]> = {
  malformed: ["malformedTitle", "malformed"],
  tooBig: ["tooBigTitle", "tooBigNotice"],
  newer: ["newerTitle", "newer"],
};

/** A link that can't open says why, kindly, and lands you on Home. It never crashes the app. */
export function ShareNotice() {
  const notice = useStore(shareView, (s) => s.notice);
  const locale = useStore(editor, (s) => s.locale);
  const id = useId();
  const modal = useModalDialog(!!notice, dismissShareNotice);
  if (!notice) return null;
  const [title, body] = NOTICE[notice];
  return (
    <dialog ref={modal} className="scrim cs-native-modal" aria-modal="true" tabIndex={-1} aria-labelledby={`${id}-title`} aria-describedby={`${id}-body`} onPointerDown={(e) => e.target === e.currentTarget && dismissShareNotice()}>
      <div className="dialog cs-share-notice" onPointerDown={(e) => e.stopPropagation()}>
        <span className="cs-share-notice-mark" aria-hidden>
          <I.share size={20} />
        </span>
        <h3 id={`${id}-title`}>{shareText(locale, title)}</h3>
        <p id={`${id}-body`} className="hint">
          {shareText(locale, body)}
        </p>
        <div className="actions">
          <button className="btn primary" type="button" data-modal-autofocus onClick={dismissShareNotice}>
            {shareText(locale, "ok")}
          </button>
        </div>
      </div>
    </dialog>
  );
}

const MAX_FILE_BYTES = 25_000_000;

/** Open a .forge.json file (a downloaded project, or an older export) as a project of your own. */
export function openForgeFile() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,.forge.json,.circ,application/json,application/xml,text/xml";
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file) return;
    const locale = editor.get().locale;
    const refuse = () => toast(editorChromeCopy(locale, "notCircuit"), "warn");
    if (file.size > MAX_FILE_BYTES) return refuse();
    let raw: unknown;
    try {
      const text = await file.text();
      if (file.name.toLowerCase().endsWith(".circ") || text.trimStart().startsWith("<")) {
        const [{ importCirc }, { circNotice }] = await Promise.all([import("../../interop/logisim/import"), import("../../interop/logisim/ImportNotice")]);
        const { project, report } = importCirc(text);
        circNotice.set({ project, report });
        return;
      }
      raw = JSON.parse(text);
    } catch {
      return refuse();
    }
    // A share payload saved as a file opens too.
    const candidate = raw && typeof raw === "object" && "f" in raw && (raw as { f?: unknown }).f === "forge" ? (raw as { p?: unknown }).p : raw;
    const read = readProject(candidate);
    if (!read.ok) return refuse();
    loadProject(read.project);
  };
  input.click();
}
