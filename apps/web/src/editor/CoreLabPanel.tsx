import { createMemo, createSignal } from "solid-js";
import { configuredLocale, type LocaleId } from "../lib/i18n";
import { DEMO_PROGRAMS, type RunMode, type RunResult } from "../lib/rv32iMini";
import { applyCoreLabRun } from "./coreLabPanelActions";
import { defaultCoreLabMode } from "./coreLabPanelModel";
import { CoreLabPanelChrome } from "./CoreLabPanelChrome";
import { CoreLabPanelControls } from "./CoreLabPanelControls";
import { CoreLabPanelResult } from "./CoreLabPanelResult";

export function CoreLabPanel(props: {
  mode?: RunMode;
  onCpi?: (cpi: number, ipc: number, stalls: number) => void;
  onPass?: (programId: string) => void;
}) {
  const [localeId] = createSignal<LocaleId>(configuredLocale());
  const [progId, setProgId] = createSignal(DEMO_PROGRAMS[0]!.id);
  const [source, setSource] = createSignal(DEMO_PROGRAMS[0]!.source);
  const [mode, setMode] = createSignal<RunMode>(defaultCoreLabMode(props.mode));
  const [result, setResult] = createSignal<RunResult | null>(null);
  const [error, setError] = createSignal<string | null>(null);
  const [passMsg, setPassMsg] = createSignal<string | null>(null);
  const demo = createMemo(() => DEMO_PROGRAMS.find((d) => d.id === progId()) ?? DEMO_PROGRAMS[0]!);

  function run() {
    const next = applyCoreLabRun({
      source: source(),
      mode: mode(),
      demo: demo(),
      locale: localeId(),
      onCpi: props.onCpi,
      onPass: props.onPass,
    });
    setResult(next.result);
    setError(next.error);
    setPassMsg(next.passMsg);
  }

  return (
    <div class="space-y-2" data-core-lab data-core-prog={progId()} data-core-mode={mode()}>
      <CoreLabPanelChrome locale={localeId()} />
      <CoreLabPanelControls
        locale={localeId()}
        progId={progId()}
        mode={mode()}
        source={source()}
        onPickProgram={(id, src) => {
          setProgId(id);
          setSource(src);
          setResult(null);
          setPassMsg(null);
        }}
        onMode={setMode}
        onSource={setSource}
        onRun={run}
      />
      <CoreLabPanelResult
        locale={localeId()}
        error={error()}
        passMsg={passMsg()}
        result={result()}
      />
    </div>
  );
}
