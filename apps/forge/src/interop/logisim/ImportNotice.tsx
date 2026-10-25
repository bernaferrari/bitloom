import "./importNotice.css";
import { useId } from "react";
import { createStore, useStore } from "../../state/store";
import { loadProject } from "../../state/editor";
import { useModalDialog } from "../../ui/useModalDialog";
import type { Project } from "../../model/types";
import type { CircReport } from "./import";
export const circNotice = createStore<{ project: Project | null; report: CircReport | null }>({ project: null, report: null });
const close = () => circNotice.set({ project: null, report: null });
export function ImportNotice() {
  const { project, report } = useStore(circNotice, s => s);
  const id = useId(), modal = useModalDialog(!!report, close);
  if (!report) return null;
  return <dialog ref={modal} className="scrim cs-native-modal cs-circ-scrim" aria-modal="true" aria-labelledby={id} onCancel={close}>
    <div className="dialog cs-circ-card"><h3 id={id}>{report.errors.length ? "Logisim conversion needs attention" : "Ready to open in Forge"}</h3>
      <p>{report.errors.length ? "Some components or connections could not be converted. Your current circuit is unchanged." : "The logic is connected using Forge components. Here is what changed."}</p>
      <p>{report.errors.length} errors · {report.warnings.length} conversion notes</p>
      <ul className="cs-circ-messages">{[...report.errors, ...report.warnings].slice(0, 100).map((message, i) => <li key={i}>{message}</li>)}</ul>
      {report.errors.length + report.warnings.length > 100 && <p>Showing the first 100 messages. Unsupported components remain listed as errors; this copy is incomplete.</p>}
      <div className="actions"><button type="button" className="btn" onClick={close}>Cancel</button>
        {project && <button type="button" className="btn primary" onClick={() => { loadProject(project); close(); }}>{report.errors.length ? "Open incomplete copy" : "Open circuit"}</button>}</div>
    </div>
  </dialog>;
}
