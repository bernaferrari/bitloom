import "./importNotice.css";
import { useId } from "react";
import { createStore, useStore } from "../../state/store";
import { loadProject } from "../../state/editor";
import { useModalDialog } from "../../ui/useModalDialog";
import type { Project } from "../../model/types";
import type { CircReport } from "./import";
export const circNotice = createStore<{ project: Project | null; report: CircReport | null }>({
  project: null,
  report: null,
});
const close = () => circNotice.set({ project: null, report: null });
function Messages({ items }: { items: string[] }) {
  return (
    <ul className="cs-circ-messages">
      {items.slice(0, 100).map((message, i) => (
        <li key={i}>{message}</li>
      ))}
      {items.length > 100 && <li>{items.length - 100} more messages</li>}
    </ul>
  );
}
export function ImportNotice() {
  const { project, report } = useStore(circNotice, (s) => s);
  const id = useId(),
    modal = useModalDialog(!!report, close);
  if (!report) return null;
  return (
    <dialog
      ref={modal}
      className="scrim cs-native-modal cs-circ-scrim"
      aria-modal="true"
      aria-labelledby={id}
      onCancel={close}
    >
      <div className="dialog cs-circ-card">
        <h3 id={id}>
          {!project
            ? "Couldn’t export to Logisim"
            : report.errors.length
              ? "Incomplete Logisim circuit"
              : "Ready to open in Logigood"}
        </h3>
        <p>
          {!project
            ? "No file was written. Resolve these issues before exporting."
            : report.errors.length
              ? "This copy may behave differently. The original file and your current circuit are unchanged."
              : "No conversion errors found. Check the outputs before submitting your work."}
        </p>
        {!!report.errors.length && <Messages items={report.errors} />}
        {project && !!report.warnings.length && (
          <details>
            <summary>Conversion notes ({report.warnings.length})</summary>
            <Messages items={report.warnings} />
          </details>
        )}
        <div className="actions">
          <button type="button" className="btn" onClick={close}>
            Cancel
          </button>
          {project && (
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                loadProject(project);
                close();
              }}
            >
              {report.errors.length ? "Open incomplete copy" : "Open circuit"}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
