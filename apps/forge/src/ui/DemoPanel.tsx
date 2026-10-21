import { useState } from "react";
import { circuitDemo, copyDemoLink, copyDemoMachine, dismissDemo, finishDemoRecording, playDemo, startDemoRecording } from "../state/circuitDemo";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import "./demoPanel.css";

export function DemoPanel() {
  const session = useStore(circuitDemo, (state) => state);
  const locale = useStore(editor, (state) => state.locale);
  const [copying, setCopying] = useState(false);
  if (session.phase === "idle") return null;
  const pt = locale === "pt";
  const recording = session.phase === "recording", playing = session.phase === "playing";
  const hasSteps = !!session.demo?.steps.length;
  const received = session.shared;
  const copyLink = async () => { setCopying(true); try { await copyDemoLink(); } finally { setCopying(false); } };
  return (
    <section className="cs-demo-panel" aria-label={pt ? "Demonstração do circuito" : "Circuit demonstration"} data-demo-phase={session.phase}>
      <div className="cs-demo-heading">
        <strong>{recording ? pt ? "Gravando sua máquina" : "Recording your machine" : playing ? pt ? "Sua máquina em ação" : "Your machine in action" : pt ? "Uma máquina para explorar" : "A machine to explore"}</strong>
        <button type="button" className="btn ghost" onClick={dismissDemo}>{pt ? "Inspecionar" : "Inspect"}</button>
      </div>
      <p role="status">{session.phase === "error" ? session.error : recording
        ? pt ? "Memória reiniciada. Mude entradas ou execute o relógio. Até 30 segundos e 512 passos de relógio." : "Memory reset. Change inputs or run the clock. Up to 30 seconds and 512 clock edges."
        : playing ? `${session.stepCount}/${session.demo?.steps.length ?? 0} · ${session.tickCount} ${pt ? "passos de relógio" : "clock edges"}`
        : received ? pt ? "Execute os sinais gravados, explore como funciona ou faça sua própria versão." : "Run the recorded signals, explore how it works, or make your own version."
        : hasSteps ? pt ? "Pronta. A reprodução usa estas entradas e passos de relógio no simulador real." : "Ready. Playback applies your inputs and clock edges to the real simulator."
        : pt ? "Nenhuma mudança gravada. Tente mudar uma entrada ou executar o relógio." : "No changes recorded. Try changing an input or running the clock."}</p>
      <div className="cs-demo-actions">
        {recording ? <button type="button" className="btn primary" onClick={finishDemoRecording}>{pt ? "Concluir gravação" : "Finish recording"}</button> : <>
          <button type="button" className="btn primary" disabled={playing || !hasSteps} onClick={playDemo}>{pt ? "Executar demonstração" : "Run demo"}</button>
          {received ? <button type="button" className="btn" onClick={copyDemoMachine}>{pt ? "Fazer uma cópia" : "Make a copy"}</button> : <button type="button" className="btn" disabled={copying || !hasSteps || session.phase === "error"} onClick={copyLink}>{pt ? "Copiar link da demonstração" : "Copy demo link"}</button>}
          {session.phase === "error" || !hasSteps ? <button type="button" className="btn ghost" onClick={startDemoRecording}>{pt ? "Gravar novamente" : "Record again"}</button> : null}
        </>}
      </div>
    </section>
  );
}
