import type { LocaleId } from "../lib/i18n";
import { playerBrand } from "../lib/brand";
import { Show, createSignal } from "solid-js";

export type HomeRecoveryCenterProps = Readonly<{
  locale: LocaleId;
  hidden: boolean;
  onExport: () => Promise<void> | void;
  onImportText: (text: string) => Promise<void> | void;
  onResetProgress: () => void;
  onResetAll: () => void;
}>;

export function HomeRecoveryCenter(props: HomeRecoveryCenterProps) {
  let fileInput: HTMLInputElement | undefined;
  const [busy, setBusy] = createSignal<"export" | "restore" | null>(null);
  const [notice, setNotice] = createSignal<{ error: boolean; text: string }>();
  const copy = () =>
    props.locale === "pt-BR"
      ? {
          label: "Dados locais",
          title: "Proteja seu trabalho primeiro",
          description:
            "Seus projetos e progresso ficam neste dispositivo. Baixe um backup antes de trocar de navegador ou computador.",
          backup: "Baixar backup",
          backupHint: "Guarda projetos, progresso, preferências e conquistas juntos.",
          restore: "Restaurar backup",
          restoreHint: `Escolha um backup do ${playerBrand("pt-BR").name} para recuperar seu trabalho.`,
          technical: "Recuperar uma placa ou tudo",
          technicalBody:
            "Se apenas a placa atual precisa de um novo começo, restaure o circuito inicial da missão. Use um backup para recuperar todos os projetos e o progresso.",
          danger: "Opções de reinício",
          dangerHint: "Estas ações apagam o progresso salvo e pedem confirmação.",
          resetProgress: "Zerar somente o progresso…",
          resetAll: "Zerar progresso e preferências…",
          downloading: "Preparando backup…",
          restoring: "Restaurando backup…",
          downloaded: "Download iniciado. Guarde o backup em um lugar seguro.",
          restored: "Backup restaurado.",
          exportFailed: "Não foi possível baixar o backup. Tente novamente.",
          restoreFailed:
            "Não foi possível restaurar este backup. Escolha um backup válido e tente novamente.",
        }
      : {
          label: "Local data",
          title: "Protect your work first",
          description:
            "Your projects and progress stay on this device. Download a backup before switching browsers or computers.",
          backup: "Download backup",
          backupHint: "Keeps projects, progress, preferences, and achievements together.",
          restore: "Restore backup",
          restoreHint: `Choose a ${playerBrand("en").name} backup to bring your saved work back.`,
          technical: "Recover one board or everything",
          technicalBody:
            "If only the current board needs a fresh start, restore its mission starter. Use a backup to recover every project and your progress.",
          danger: "Reset options",
          dangerHint: "These actions erase saved progress and ask for confirmation.",
          resetProgress: "Reset progress only…",
          resetAll: "Reset progress and preferences…",
          downloading: "Preparing backup…",
          restoring: "Restoring backup…",
          downloaded: "Download started. Keep the backup somewhere safe.",
          restored: "Backup restored.",
          exportFailed: "Could not download the backup. Try again.",
          restoreFailed: "Could not restore this backup. Choose a valid backup and try again.",
        };

  async function exportBackup() {
    if (busy()) return;
    setBusy("export");
    setNotice(undefined);
    try {
      await props.onExport();
      setNotice({ error: false, text: copy().downloaded });
    } catch {
      setNotice({ error: true, text: copy().exportFailed });
    } finally {
      setBusy(null);
    }
  }

  async function restoreBackup(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file || busy()) return;
    setBusy("restore");
    setNotice(undefined);
    try {
      await props.onImportText(await file.text());
      setNotice({ error: false, text: copy().restored });
    } catch {
      setNotice({ error: true, text: copy().restoreFailed });
    } finally {
      input.value = "";
      setBusy(null);
    }
  }

  return (
    <section
      class="cs-recovery-center"
      data-home-destination-panel="recovery"
      data-reset-progress
      data-home-operations
      hidden={props.hidden}
      aria-labelledby="home-recovery-title"
    >
      <div class="cs-secondary-hero">
        <p class="cs-learn-kicker">{copy().label}</p>
        <h2 id="home-recovery-title">{copy().title}</h2>
        <p>{copy().description}</p>
      </div>

      <div class="cs-recovery-actions" data-home-backup aria-busy={busy() !== null}>
        <article>
          <span aria-hidden="true">↓</span>
          <div>
            <h3>{copy().backup}</h3>
            <p>{copy().backupHint}</p>
          </div>
          <button
            type="button"
            class="cs-btn cs-btn--primary"
            data-backup-export
            data-home-backup-export
            disabled={busy() !== null}
            onClick={exportBackup}
          >
            {busy() === "export" ? copy().downloading : copy().backup}
          </button>
        </article>
        <article>
          <span aria-hidden="true">↑</span>
          <div>
            <h3>{copy().restore}</h3>
            <p>{copy().restoreHint}</p>
          </div>
          <input
            ref={(element) => {
              fileInput = element;
            }}
            class="sr-only"
            type="file"
            aria-label={copy().restore}
            accept="application/json,.json"
            tabindex="-1"
            onChange={(event) => restoreBackup(event.currentTarget)}
          />
          <button
            type="button"
            class="cs-btn cs-btn--secondary"
            data-backup-import
            data-home-backup-import
            disabled={busy() !== null}
            onClick={() => fileInput?.click()}
          >
            {busy() === "restore" ? copy().restoring : copy().restore}
          </button>
        </article>
      </div>
      <Show when={busy()}>
        <p class="cs-secondary-feedback" role="status">
          {busy() === "restore" ? copy().restoring : copy().downloading}
        </p>
      </Show>
      <Show when={notice()}>
        {(message) => (
          <p
            class="cs-secondary-feedback"
            role={message().error ? "alert" : "status"}
            data-recovery-status
          >
            {message().text}
          </p>
        )}
      </Show>

      <details class="cs-secondary-details">
        <summary>{copy().technical}</summary>
        <p data-cloud-disclaimer data-home-cloud-disclaimer>
          {copy().technicalBody}
        </p>
        <span hidden data-home-softlock-stranger-tip data-softlock-stranger-tip />
        <span hidden data-home-softlock-stranger-law data-softlock-stranger-law />
      </details>

      <details class="cs-recovery-danger">
        <summary>
          <span>{copy().danger}</span>
          <small>{copy().dangerHint}</small>
        </summary>
        <div>
          <button
            type="button"
            class="cs-btn cs-btn--secondary"
            data-reset-progress-btn
            disabled={busy() !== null}
            onClick={props.onResetProgress}
          >
            {copy().resetProgress}
          </button>
          <button
            type="button"
            class="cs-btn cs-btn--danger"
            data-reset-prefs-btn
            disabled={busy() !== null}
            onClick={props.onResetAll}
          >
            {copy().resetAll}
          </button>
        </div>
      </details>
    </section>
  );
}
