import { createSignal, createUniqueId, For, Show } from "solid-js";
import { exportKiCadBoard, type BoardDocument } from "@signal-foundry/project-model";
import { createBoardExchangeZip } from "./boardExchangeZip";
import type { LocaleId } from "../lib/i18n";

type Diagnostics = ReturnType<typeof exportKiCadBoard>["diagnostics"];

function downloadPackage(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  try {
    anchor.href = url;
    anchor.download = fileName;
    anchor.hidden = true;
    document.body.append(anchor);
    anchor.click();
  } finally {
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

/** Exchange reads the persisted board, independently of edit permission and transient previews. */
export function BoardExchangeControls(props: {
  board: BoardDocument;
  hasPreview: boolean;
  locale: LocaleId;
}) {
  const text = (en: string, pt: string) => (props.locale === "pt-BR" ? pt : en);
  const descriptionId = createUniqueId();
  const [busy, setBusy] = createSignal(false);
  const [diagnostics, setDiagnostics] = createSignal<Diagnostics>([]);
  const [feedback, setFeedback] = createSignal("");
  const [failed, setFailed] = createSignal(false);
  const [diagnosticBoard, setDiagnosticBoard] = createSignal(props.board);
  let button: HTMLButtonElement | undefined;
  const location = (path: string) => {
    if (path === "footprints") return text("Pads", "Pads");
    if (path === "devices") return text("Packages", "Encapsulamentos");
    if (path === "stackup") return text("Layer stack", "Pilha de camadas");
    const device = /^devices\[(\d+)\]/.exec(path);
    if (device) return diagnosticBoard().devices[Number(device[1])]?.reference ?? path;
    const footprint = /^footprints\[(\d+)\]/.exec(path);
    if (footprint) {
      const item = diagnosticBoard().footprints[Number(footprint[1])];
      const pad = /\.pads\[(\d+)\]/.exec(path);
      return item
        ? `${item.name}${pad ? ` · ${text("Pad", "Pad")} ${item.pads[Number(pad[1])]?.packagePin ?? ""}` : ""}`
        : path;
    }
    const net = /^nets\[(\d+)\]/.exec(path);
    return net ? (diagnosticBoard().nets[Number(net[1])]?.name ?? path) : path;
  };
  const download = async () => {
    if (busy()) return;
    const savedBoard = props.board;
    setDiagnosticBoard(savedBoard);
    const restoreFocus = document.activeElement === button;
    setBusy(true);
    setFeedback("");
    setDiagnostics([]);
    setFailed(false);
    await Promise.resolve();
    try {
      const result = exportKiCadBoard(savedBoard);
      setDiagnostics(result.diagnostics);
      if (!result.ok) {
        setFailed(true);
        setFeedback(
          text(
            "This saved board cannot be exported yet. Resolve the details below, then try again.",
            "Esta placa salva ainda não pode ser exportada. Resolva os detalhes abaixo e tente novamente.",
          ),
        );
        return;
      }
      const blob = createBoardExchangeZip(result.files);
      const fileName = `${result.fileName.replace(/\.kicad_pcb$/i, "")}.zip`;
      downloadPackage(blob, fileName);
      setFeedback(
        text(
          `${fileName} is ready. Extract the files together, then open the project in KiCad.`,
          `${fileName} está pronto. Extraia os arquivos juntos e abra o projeto no KiCad.`,
        ),
      );
    } catch {
      setFailed(true);
      setFeedback(
        text(
          "The file could not be prepared. Your saved board is unchanged. Try again.",
          "Não foi possível preparar o arquivo. Sua placa salva está intacta. Tente novamente.",
        ),
      );
    } finally {
      setBusy(false);
      if (
        restoreFocus &&
        (document.activeElement === document.body || document.activeElement === button)
      )
        button?.focus({ preventScroll: true });
    }
  };
  return (
    <details class="cs-pcb-checks" data-board-exchange>
      <summary>{text("KiCad export", "Exportar para KiCad")}</summary>
      <div class="cs-pcb-route-card">
        <span id={descriptionId}>
          {text(
            "Saved board, project settings, and design rules. Extract the ZIP and open .kicad_pro in KiCad.",
            "Placa salva, configurações do projeto e regras de projeto. Extraia o ZIP e abra .kicad_pro no KiCad.",
          )}
        </span>
        <Show when={props.hasPreview}>
          <span role="status" data-board-export-preview-notice>
            {text(
              "Your current preview is not included. Apply it first to export that edit, or download the last saved board.",
              "Sua prévia atual não será incluída. Aplique-a para exportar essa edição ou baixe a última placa salva.",
            )}
          </span>
        </Show>
        <button
          ref={(node) => {
            button = node;
          }}
          type="button"
          class="cs-pcb-button"
          disabled={busy()}
          aria-busy={busy()}
          aria-describedby={descriptionId}
          aria-label={text("Download KiCad ZIP", "Baixar ZIP para KiCad")}
          data-board-kicad-export
          onClick={() => {
            void download();
          }}
        >
          {busy()
            ? text("Preparing…", "Preparando…")
            : text("Download KiCad ZIP", "Baixar ZIP para KiCad")}
        </button>
        <Show when={feedback()}>
          <span role={failed() ? "alert" : "status"} data-board-export-feedback>
            {feedback()}
          </span>
        </Show>
        <Show when={diagnostics().length}>
          <details class="cs-pcb-checks" open={failed()} data-board-export-notes>
            <summary>
              {text("Export notes", "Notas da exportação")} · {diagnostics().length}
            </summary>
            <div class="cs-pcb-nets">
              <For each={diagnostics()}>
                {(diagnostic) => (
                  <p
                    role={diagnostic.severity === "error" ? "alert" : undefined}
                    data-board-export-diagnostic={diagnostic.code}
                  >
                    <strong>{location(diagnostic.path)}</strong>
                    {" · "}
                    {diagnostic.message}
                  </p>
                )}
              </For>
            </div>
          </details>
        </Show>
      </div>
    </details>
  );
}
