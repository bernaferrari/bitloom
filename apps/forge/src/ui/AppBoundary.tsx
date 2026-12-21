import { Component, type ReactNode } from "react";
import { editor } from "../state/editor";
import { downloadJson, flushPendingSave } from "../state/storage";
import "./appRecovery.css";

export function isViewLoadError(error: Error) {
  return /Unable to preload CSS|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Loading chunk .+ failed/i.test(error.message);
}

/** Keep recovery usable even when the editor's own lazy bundle cannot load. */
export class AppBoundary extends Component<{ children: ReactNode }, { error: Error | null; saveFailed: boolean; downloaded: boolean }> {
  state = { error: null as Error | null, saveFailed: false, downloaded: false };
  static getDerivedStateFromError(error: Error) { return { error }; }
  private reload = () => {
    if (!flushPendingSave() && !this.state.downloaded) { this.setState({ saveFailed: true }); return; }
    location.reload();
  };
  render() {
    const error = this.state.error;
    if (!error) return this.props.children;
    const loading = isViewLoadError(error), pt = editor.get().locale === "pt";
    const text = (en: string, portuguese: string) => pt ? portuguese : en;
    const project = editor.get().project;
    const hasCircuit = Object.values(project.circuits).some(c => c.parts.length || c.notes.length);
    return <main className="cs-app-recovery">
      <section className="cs-app-recovery-card" aria-labelledby="recovery-title">
        <span className="cs-app-recovery-mark" aria-hidden="true">Forge</span>
        <h1 id="recovery-title">{loading ? text("This view couldn’t load", "Não foi possível abrir esta tela") : text("Let’s get your circuit back", "Vamos recuperar seu circuito")}</h1>
        <p>{loading ? text("A connection issue or an app update may have interrupted loading. Reconnect, then reload to try again.", "Uma falha de conexão ou atualização pode ter interrompido o carregamento. Reconecte e recarregue para tentar novamente.") : text("The editor encountered a problem. Download a copy of your circuit, then try again.", "O editor encontrou um problema. Baixe uma cópia do circuito e tente novamente.")}</p>
        {this.state.saveFailed && <p role="alert">{text("Device storage couldn’t save the latest edit. Download a copy before reloading.", "O armazenamento não salvou a última edição. Baixe uma cópia antes de recarregar.")}</p>}
        <div className="cs-app-recovery-actions">
          <button type="button" className="btn primary" onClick={loading ? this.reload : () => this.setState({ error: null })}>{loading ? text("Reload app", "Recarregar app") : text("Try again", "Tentar novamente")}</button>
          {hasCircuit && <button type="button" className="btn" onClick={() => { downloadJson(project); this.setState({ downloaded: true }); }}>{text("Download circuit", "Baixar circuito")}</button>}
          {!loading && <button type="button" className="btn" onClick={this.reload}>{text("Reload", "Recarregar")}</button>}
        </div>
        <details><summary>{text("Technical details", "Detalhes técnicos")}</summary><pre>{error.message}</pre></details>
      </section>
    </main>;
  }
}
